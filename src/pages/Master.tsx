import { useMemo, useState, type FormEvent } from "react";
import { useAppContext } from "../context/AppContext";
import type { ExerciseMaster, RecordType, RestTimerSound } from "../types";
import { playRestSound } from "../utils/notifications";
import { getAppSettings, saveAppSettings } from "../utils/storage";

type FormState = {
  id: string | null;
  name: string;
  category: string;
  recordType: RecordType;
  defaultRestSeconds: string;
  memo: string;
};

const emptyForm: FormState = {
  id: null,
  name: "",
  category: "胸",
  recordType: "weight_reps",
  defaultRestSeconds: "120",
  memo: ""
};

const categoryDefaults = ["胸", "背中", "肩", "二頭筋", "三頭筋", "脚", "腹筋", "その他"];

const createId = () => {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
};

const Master = () => {
  const { state, dispatch } = useAppContext();
  const [form, setForm] = useState<FormState>(emptyForm);
  const [filterCategory, setFilterCategory] = useState("すべて");
  const [globalSound, setGlobalSound] = useState<RestTimerSound>(
    () => getAppSettings().restTimerSound
  );

  const categories = useMemo(() => {
    const set = new Set([...categoryDefaults, ...state.masters.map((m) => m.category)]);
    return ["すべて", ...Array.from(set)];
  }, [state.masters]);

  const filteredMasters = useMemo(
    () =>
      filterCategory === "すべて"
        ? state.masters
        : state.masters.filter((m) => m.category === filterCategory),
    [filterCategory, state.masters]
  );

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    const payload: ExerciseMaster = {
      id: form.id ?? createId(),
      name: form.name.trim(),
      category: form.category,
      recordType: form.recordType,
      defaultRestSeconds: Math.max(0, Number(form.defaultRestSeconds) || 120),
      memo: form.memo.trim()
    };
    dispatch({
      type: form.id ? "UPDATE_MASTER" : "ADD_MASTER",
      payload
    });
    setForm(emptyForm);
  };

  return (
    <main className="mx-auto max-w-3xl space-y-5 p-4 pb-24">
      <h1 className="text-2xl font-bold">メニューマスタ管理</h1>
      <form className="space-y-3 rounded-lg border bg-white p-4" onSubmit={submit}>
        <div className="grid gap-3 sm:grid-cols-2">
          <input
            className="rounded border p-2"
            placeholder="種目名"
            value={form.name}
            onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
          />
          <select
            className="rounded border p-2"
            value={form.category}
            onChange={(e) => setForm((prev) => ({ ...prev, category: e.target.value }))}
          >
            {categoryDefaults.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <select
            className="rounded border p-2"
            value={form.recordType}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, recordType: e.target.value as RecordType }))
            }
          >
            <option value="weight_reps">重量×回数</option>
            <option value="reps_only">回数のみ</option>
            <option value="duration">時間</option>
          </select>
          <input
            className="rounded border p-2"
            inputMode="numeric"
            placeholder="デフォルト休憩秒"
            value={form.defaultRestSeconds}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, defaultRestSeconds: e.target.value }))
            }
          />
        </div>
        <textarea
          className="h-20 w-full rounded border p-2"
          placeholder="メモ"
          value={form.memo}
          onChange={(e) => setForm((prev) => ({ ...prev, memo: e.target.value }))}
        />
        <div className="flex gap-2">
          <button className="rounded bg-primary px-4 py-2 text-white" type="submit">
            {form.id ? "更新" : "追加"}
          </button>
          <button
            type="button"
            className="rounded bg-slate-200 px-4 py-2"
            onClick={() => setForm(emptyForm)}
          >
            クリア
          </button>
        </div>
      </form>

      <section className="rounded-lg border bg-white p-4">
        <h2 className="text-lg font-semibold">全体通知設定</h2>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <select
            className="rounded border p-2"
            value={globalSound}
            onChange={(e) => {
              const sound = e.target.value as RestTimerSound;
              setGlobalSound(sound);
              saveAppSettings({ restTimerSound: sound });
            }}
          >
            <option value="tone_a">通知音A</option>
            <option value="tone_b">通知音B</option>
            <option value="tone_c">通知音C</option>
          </select>
          <button
            className="rounded bg-primary px-3 py-2 text-sm font-semibold text-white"
            onClick={() => playRestSound(globalSound)}
          >
            再生テスト
          </button>
        </div>
      </section>

      <div className="flex items-center gap-2">
        <label htmlFor="categoryFilter" className="text-sm font-medium">
          カテゴリ絞り込み
        </label>
        <select
          id="categoryFilter"
          className="rounded border p-2"
          value={filterCategory}
          onChange={(e) => setFilterCategory(e.target.value)}
        >
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-2">
        {filteredMasters.map((master) => (
          <article key={master.id} className="rounded border bg-white p-3">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-semibold">{master.name}</p>
                <p className="text-sm text-slate-600">
                  {master.category} / {master.recordType} / 休憩{master.defaultRestSeconds}s
                </p>
                {master.memo && <p className="text-sm text-slate-500">{master.memo}</p>}
              </div>
              <div className="flex gap-2">
                <button
                  className="rounded bg-slate-200 px-3 py-1 text-sm"
                  onClick={() =>
                    setForm({
                      id: master.id,
                      name: master.name,
                      category: master.category,
                      recordType: master.recordType,
                      defaultRestSeconds: String(master.defaultRestSeconds),
                      memo: master.memo
                    })
                  }
                >
                  編集
                </button>
                <button
                  className="rounded bg-rose-600 px-3 py-1 text-sm text-white"
                  onClick={() => {
                    if (!window.confirm("この種目を削除しますか？")) return;
                    dispatch({ type: "DELETE_MASTER", payload: master.id });
                  }}
                >
                  削除
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </main>
  );
};

export default Master;
