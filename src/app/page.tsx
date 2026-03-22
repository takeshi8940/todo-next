"use client"; // このファイルはクライアント側（ブラウザ）で動作するコンポーネントであることを宣言

import { useReducer, useState, useRef, useEffect } from "react";
import type { Todo, TodoAction, FilterType } from "@/types/todo";

// ─── Reducer ────────────────────────────────────────────────────────────────

// Todoリストの状態を変更する純粋関数（Reducer）
// 「現在の状態」と「命令（action）」を受け取り、「新しい状態」を返す
// コンポーネントの外に定義することで、ロジックとUIを分離している
function todoReducer(state: Todo[], action: TodoAction): Todo[] {
  switch (action.type) {
    case "ADD_TODO": {
      const text = action.payload.trim(); // 前後の空白を除去
      if (!text) return state; // 空文字の場合は何もしない
      // 新しいTodoオブジェクトを作成
      const newTodo: Todo = {
        id: crypto.randomUUID(), // ブラウザ標準のAPIで一意なIDを生成
        text,
        completed: false,
        createdAt: new Date(),
      };
      // 新しいTodoをリストの先頭に追加して返す（元の配列は変更しない）
      return [newTodo, ...state];
    }
    case "TOGGLE_TODO":
      // 指定したIDのTodoだけcompletedを反転させ、それ以外はそのまま返す
      return state.map((todo) =>
        todo.id === action.payload
          ? { ...todo, completed: !todo.completed } // スプレッド構文で既存の値を引き継ぎつつcompletedだけ変更
          : todo
      );
    case "DELETE_TODO":
      // 指定したID以外のTodoだけを残して返す
      return state.filter((todo) => todo.id !== action.payload);
    case "CLEAR_COMPLETED":
      // 未完了のTodoだけを残して返す
      return state.filter((todo) => !todo.completed);
    default:
      return state;
  }
}

// ─── Icons ───────────────────────────────────────────────────────────────────
// アイコンはすべてSVGで直接描画している（外部ライブラリ不使用）

// チェックマーク（✓）のアイコン
function CheckIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={3}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="w-3 h-3 text-white"
    >
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}

// ゴミ箱のアイコン
function TrashIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="w-4 h-4"
    >
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
      <path d="M10 11v6" />
      <path d="M14 11v6" />
      <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
    </svg>
  );
}

// 「＋」（プラス）のアイコン
function PlusIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="w-5 h-5"
    >
      <line x1="12" y1="5" x2="12" y2="19" />
      <line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  );
}

// クリップボードのアイコン（Todoが空のときに表示）
function ClipboardIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="w-12 h-12 text-gray-300"
    >
      <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
      <rect x="8" y="2" width="8" height="4" rx="1" ry="1" />
      <line x1="9" y1="12" x2="15" y2="12" />
      <line x1="9" y1="16" x2="13" y2="16" />
    </svg>
  );
}

// ─── Todo Item ────────────────────────────────────────────────────────────────

// TodoItemコンポーネントが受け取るpropsの型定義
interface TodoItemProps {
  todo: Todo;                    // 表示するTodoのデータ
  onToggle: (id: string) => void; // 完了/未完了を切り替えるときに呼ぶ関数
  onDelete: (id: string) => void; // 削除するときに呼ぶ関数
}

// 1件のTodoを表示するコンポーネント
function TodoItem({ todo, onToggle, onDelete }: TodoItemProps) {
  // マウスがこの要素の上にあるかどうかを管理するstate
  const [hovered, setHovered] = useState(false);
  // 削除アニメーション中かどうかを管理するstate
  const [deleting, setDeleting] = useState(false);

  // 削除ボタンが押されたときの処理
  // すぐに削除するのではなく、まずアニメーション（フェードアウト）を開始し、
  // 180ms後に実際の削除処理を呼び出す
  const handleDelete = () => {
    setDeleting(true);
    setTimeout(() => onDelete(todo.id), 180);
  };

  return (
    <li
      className={`group flex items-center gap-3 px-4 py-3.5 rounded-xl
                  bg-white border border-gray-100 shadow-sm
                  transition-all duration-200
                  hover:shadow-md hover:border-violet-100
                  ${deleting ? "opacity-0 scale-95" : "opacity-100 scale-100 animate-slide-in"}`}
      onMouseEnter={() => setHovered(true)}  // マウスが乗ったらhovered=true
      onMouseLeave={() => setHovered(false)} // マウスが離れたらhovered=false
    >
      {/* チェックボックスボタン：クリックで完了/未完了を切り替え */}
      <button
        onClick={() => onToggle(todo.id)}
        aria-label={todo.completed ? "未完了に戻す" : "完了にする"}
        className={`todo-checkbox ${todo.completed ? "checked" : ""}`}
      >
        {/* 完了済みのときだけチェックマークを表示 */}
        {todo.completed && <CheckIcon />}
      </button>

      {/* Todoのテキスト：完了済みは灰色＋取り消し線 */}
      <span
        className={`flex-1 text-sm leading-relaxed transition-all duration-200
                    ${
                      todo.completed
                        ? "text-gray-400 line-through"
                        : "text-gray-700"
                    }`}
      >
        {todo.text}
      </span>

      {/* 削除ボタン：マウスホバー時のみ表示される */}
      <button
        onClick={handleDelete}
        aria-label="削除"
        className={`p-1.5 rounded-lg text-gray-400 hover:text-red-500
                    hover:bg-red-50 transition-all duration-150
                    ${hovered ? "opacity-100" : "opacity-0 group-hover:opacity-100"}`}
      >
        <TrashIcon />
      </button>
    </li>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

// 初期表示用のサンプルTodoデータ
const INITIAL_TODOS: Todo[] = [
  {
    id: "1",
    text: "Next.jsで素晴らしいアプリを作る",
    completed: false,
    createdAt: new Date(),
  },
  {
    id: "2",
    text: "Tailwind CSSで美しくスタイリングする",
    completed: true,
    createdAt: new Date(),
  },
  {
    id: "3",
    text: "本番環境にデプロイする",
    completed: false,
    createdAt: new Date(),
  },
];

// メインページコンポーネント（アプリ全体のルートUI）
export default function TodoPage() {
  // useReducer: Todoリストの状態管理
  // dispatch()にTodoActionを渡すと、todoReducerが新しい状態を計算して返す
  const [todos, dispatch] = useReducer(todoReducer, INITIAL_TODOS);

  // 現在選択中のフィルター（"all" / "active" / "completed"）
  const [filter, setFilter] = useState<FilterType>("all");

  // 入力欄のテキスト
  const [inputValue, setInputValue] = useState("");

  // 入力欄のDOM要素への参照（フォーカスを当てるために使う）
  const inputRef = useRef<HTMLInputElement>(null);

  // コンポーネントが画面に表示されたとき（マウント時）に入力欄へ自動フォーカス
  useEffect(() => {
    inputRef.current?.focus();
  }, []); // 第2引数が空配列 = 最初の1回だけ実行

  // 「追加」ボタンを押したときの処理
  const handleAddTodo = () => {
    if (!inputValue.trim()) return; // 空文字は追加しない
    dispatch({ type: "ADD_TODO", payload: inputValue }); // Reducerに追加命令を送る
    setInputValue(""); // 入力欄をリセット
    inputRef.current?.focus(); // 追加後も入力欄にフォーカスを戻す
  };

  // Enterキーを押したときに追加処理を実行する
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") handleAddTodo();
  };

  // 派生値（stateから計算される値）
  // useMemoは使わず毎回計算しているが、件数程度なら問題ない
  const totalCount = todos.length;
  const completedCount = todos.filter((t) => t.completed).length;
  const activeCount = totalCount - completedCount;

  // 現在のフィルターに応じてTodoリストを絞り込む
  const filteredTodos = todos.filter((todo) => {
    if (filter === "active") return !todo.completed;    // 未完了のみ
    if (filter === "completed") return todo.completed;  // 完了済みのみ
    return true; // "all"の場合はすべて表示
  });

  // 完了済みTodoが1件以上あるかどうか（「完了済みを削除」ボタンの表示判定に使う）
  const hasCompleted = completedCount > 0;

  // フィルタータブの定義（ラベル・値・件数をまとめて管理）
  const filters: { label: string; value: FilterType; count: number }[] = [
    { label: "すべて", value: "all", count: totalCount },
    { label: "未完了", value: "active", count: activeCount },
    { label: "完了済み", value: "completed", count: completedCount },
  ];

  return (
    <main className="min-h-screen flex flex-col items-center justify-start pt-16 pb-16 px-4">
      {/* ヘッダー：アプリタイトルと残り件数を表示 */}
      <header className="mb-8 text-center">
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-violet-600 shadow-lg shadow-violet-200 mb-4">
          {/* アプリのロゴアイコン（チェックリストSVG） */}
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="white"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="w-7 h-7"
          >
            <path d="M9 11l3 3L22 4" />
            <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
          </svg>
        </div>
        <h1 className="text-3xl font-bold text-gray-800 tracking-tight">
          Todoリスト
        </h1>
        {/* 残り件数：すべて完了したらメッセージを変える */}
        <p className="text-gray-400 text-sm mt-1">
          {activeCount === 0 && totalCount > 0
            ? "すべて完了しました！"
            : `残り ${activeCount} 件`}
        </p>
      </header>

      {/* カード全体のコンテナ */}
      <div className="w-full max-w-lg">
        {/* 入力エリア：テキスト入力 + 追加ボタン */}
        <div className="bg-white rounded-2xl shadow-xl shadow-violet-100/50 border border-gray-100 p-4 mb-4">
          <div className="flex items-center gap-2">
            <input
              ref={inputRef}
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)} // 入力のたびにstateを更新（制御コンポーネント）
              onKeyDown={handleKeyDown}
              placeholder="やることを入力してください"
              maxLength={200} // 最大200文字まで
              className="flex-1 bg-gray-50 text-gray-700 placeholder-gray-400
                         text-sm rounded-xl px-4 py-3 outline-none border border-transparent
                         focus:border-violet-300 focus:bg-white focus:ring-2 focus:ring-violet-100
                         transition-all duration-200"
            />
            {/* 追加ボタン：入力が空のときは無効化（disabled） */}
            <button
              onClick={handleAddTodo}
              disabled={!inputValue.trim()}
              aria-label="追加"
              className="flex-shrink-0 w-10 h-10 rounded-xl bg-violet-600 text-white
                         flex items-center justify-center shadow-sm
                         hover:bg-violet-700 active:scale-95
                         disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-violet-600
                         transition-all duration-150"
            >
              <PlusIcon />
            </button>
          </div>
        </div>

        {/* メインのリストカード */}
        <div className="bg-white rounded-2xl shadow-xl shadow-violet-100/50 border border-gray-100 overflow-hidden">
          {/* フィルタータブ：すべて / 未完了 / 完了済み */}
          <div className="flex items-center gap-1 px-4 pt-4 pb-3 border-b border-gray-100">
            {filters.map(({ label, value }) => (
              <button
                key={value}
                onClick={() => setFilter(value)} // クリックでフィルターを切り替え
                className={`filter-tab ${filter === value ? "active" : ""}`} // 選択中はactiveクラスを付与
              >
                {label}
              </button>
            ))}

            {/* 右側のスペーサー + 「完了済みを削除」ボタン */}
            <div className="flex-1" />
            {/* 完了済みTodoがあるときだけ表示 */}
            {hasCompleted && (
              <button
                onClick={() => dispatch({ type: "CLEAR_COMPLETED" })}
                className="text-xs text-gray-400 hover:text-red-500 px-2 py-1 rounded-lg
                           hover:bg-red-50 transition-all duration-150 font-medium"
              >
                完了済みを削除
              </button>
            )}
          </div>

          {/* 統計バッジ：合計・未完了・完了の件数をカラーバッジで表示 */}
          <div className="flex gap-3 px-4 py-3 border-b border-gray-50">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-gray-500
                             bg-gray-50 rounded-full px-3 py-1">
              <span className="w-1.5 h-1.5 rounded-full bg-gray-400 inline-block" />
              合計 {totalCount} 件
            </span>
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-600
                             bg-amber-50 rounded-full px-3 py-1">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400 inline-block" />
              未完了 {activeCount} 件
            </span>
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-600
                             bg-emerald-50 rounded-full px-3 py-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block" />
              完了 {completedCount} 件
            </span>
          </div>

          {/* Todoリスト本体 */}
          <div className="p-3">
            {/* フィルター結果が0件のときは空状態メッセージを表示 */}
            {filteredTodos.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <ClipboardIcon />
                <p className="mt-4 text-sm font-medium text-gray-400">
                  {filter === "completed"
                    ? "完了済みのタスクはありません"
                    : filter === "active"
                    ? "未完了のタスクはありません"
                    : "タスクがありません。上から追加してください！"}
                </p>
              </div>
            ) : (
              // Todoが1件以上あるときはリスト表示
              <ul className="flex flex-col gap-2">
                {filteredTodos.map((todo) => (
                  <TodoItem
                    key={todo.id} // Reactがリストの差分を効率的に検出するためにkeyが必要
                    todo={todo}
                    onToggle={(id) =>
                      dispatch({ type: "TOGGLE_TODO", payload: id })
                    }
                    onDelete={(id) =>
                      dispatch({ type: "DELETE_TODO", payload: id })
                    }
                  />
                ))}
              </ul>
            )}
          </div>

          {/* 操作ヒント：Todoが1件以上あるときのみ表示 */}
          {totalCount > 0 && (
            <div className="px-4 pb-4 pt-1">
              <p className="text-xs text-center text-gray-300">
                円をクリックして完了 &middot; ホバーで削除ボタンを表示
              </p>
            </div>
          )}
        </div>

        {/* 進捗バー：完了率をパーセントと視覚的なバーで表示 */}
        {/* Todoが1件以上あるときのみ表示 */}
        {totalCount > 0 && (
          <div className="mt-4 bg-white rounded-2xl shadow-lg shadow-violet-100/50 border border-gray-100 p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-medium text-gray-500">
                進捗状況
              </span>
              {/* 完了率を0〜100%で表示（小数点以下は四捨五入） */}
              <span className="text-xs font-semibold text-violet-600">
                {Math.round((completedCount / totalCount) * 100)}%
              </span>
            </div>
            {/* バーの背景（グレー） */}
            <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
              {/* 完了率に応じてwidthが変化するバー（CSSトランジションでなめらかに変化） */}
              <div
                className="h-full bg-gradient-to-r from-violet-500 to-purple-500 rounded-full
                           transition-all duration-500 ease-out"
                style={{
                  width: `${(completedCount / totalCount) * 100}%`,
                }}
              />
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
