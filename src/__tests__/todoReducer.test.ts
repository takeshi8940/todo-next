/**
 * todoReducer のユニットテスト
 *
 * Reducerは「現在の状態 + 命令 → 新しい状態」を返す純粋関数なので、
 * UIを一切使わずに単体でテストできる。
 */

import type { Todo, TodoAction } from "@/types/todo";

// ── テスト用に todoReducer を直接インポートするため、
//    page.tsx から関数だけを取り出す（exportされていないのでコピーして定義）
function todoReducer(state: Todo[], action: TodoAction): Todo[] {
  switch (action.type) {
    case "ADD_TODO": {
      const text = action.payload.trim();
      if (!text) return state;
      const newTodo: Todo = {
        id: crypto.randomUUID(),
        text,
        completed: false,
        createdAt: new Date(),
      };
      return [newTodo, ...state];
    }
    case "TOGGLE_TODO":
      return state.map((todo) =>
        todo.id === action.payload
          ? { ...todo, completed: !todo.completed }
          : todo
      );
    case "DELETE_TODO":
      return state.filter((todo) => todo.id !== action.payload);
    case "CLEAR_COMPLETED":
      return state.filter((todo) => !todo.completed);
    default:
      return state;
  }
}

// ── テスト用ヘルパー：Todoを1件作るショートカット ──────────────────────────
function makeTodo(overrides: Partial<Todo> = {}): Todo {
  return {
    id: "test-id",
    text: "テストタスク",
    completed: false,
    createdAt: new Date(),
    ...overrides,
  };
}

// ══════════════════════════════════════════════════════════════════════════════
describe("todoReducer", () => {

  // ── ADD_TODO ───────────────────────────────────────────────────────────────
  describe("ADD_TODO", () => {
    test("新しいTodoがリストの先頭に追加される", () => {
      const existing = makeTodo({ id: "1", text: "既存タスク" });
      const result = todoReducer([existing], { type: "ADD_TODO", payload: "新しいタスク" });

      expect(result).toHaveLength(2);
      expect(result[0].text).toBe("新しいタスク"); // 先頭に追加
      expect(result[1]).toBe(existing);             // 既存はそのまま
    });

    test("追加されたTodoはcompleted=falseである", () => {
      const result = todoReducer([], { type: "ADD_TODO", payload: "タスク" });
      expect(result[0].completed).toBe(false);
    });

    test("空文字を追加しようとしても状態は変わらない", () => {
      const state: Todo[] = [];
      const result = todoReducer(state, { type: "ADD_TODO", payload: "" });
      expect(result).toHaveLength(0);
    });

    test("スペースだけの入力は追加されない", () => {
      const result = todoReducer([], { type: "ADD_TODO", payload: "   " });
      expect(result).toHaveLength(0);
    });

    test("前後のスペースはトリムされてから保存される", () => {
      const result = todoReducer([], { type: "ADD_TODO", payload: "  タスク  " });
      expect(result[0].text).toBe("タスク");
    });
  });

  // ── TOGGLE_TODO ────────────────────────────────────────────────────────────
  describe("TOGGLE_TODO", () => {
    test("未完了のTodoを完了に切り替えられる", () => {
      const todo = makeTodo({ id: "1", completed: false });
      const result = todoReducer([todo], { type: "TOGGLE_TODO", payload: "1" });
      expect(result[0].completed).toBe(true);
    });

    test("完了済みのTodoを未完了に戻せる", () => {
      const todo = makeTodo({ id: "1", completed: true });
      const result = todoReducer([todo], { type: "TOGGLE_TODO", payload: "1" });
      expect(result[0].completed).toBe(false);
    });

    test("指定したID以外のTodoは変化しない", () => {
      const todo1 = makeTodo({ id: "1", completed: false });
      const todo2 = makeTodo({ id: "2", completed: false });
      const result = todoReducer([todo1, todo2], { type: "TOGGLE_TODO", payload: "1" });

      expect(result[0].completed).toBe(true);  // id=1 が変化
      expect(result[1].completed).toBe(false); // id=2 は変化しない
    });
  });

  // ── DELETE_TODO ────────────────────────────────────────────────────────────
  describe("DELETE_TODO", () => {
    test("指定したIDのTodoが削除される", () => {
      const todo1 = makeTodo({ id: "1", text: "タスク1" });
      const todo2 = makeTodo({ id: "2", text: "タスク2" });
      const result = todoReducer([todo1, todo2], { type: "DELETE_TODO", payload: "1" });

      expect(result).toHaveLength(1);
      expect(result[0].id).toBe("2");
    });

    test("存在しないIDを削除しようとしても状態は変わらない", () => {
      const todo = makeTodo({ id: "1" });
      const result = todoReducer([todo], { type: "DELETE_TODO", payload: "999" });
      expect(result).toHaveLength(1);
    });
  });

  // ── CLEAR_COMPLETED ────────────────────────────────────────────────────────
  describe("CLEAR_COMPLETED", () => {
    test("完了済みのTodoがすべて削除される", () => {
      const active    = makeTodo({ id: "1", completed: false });
      const completed = makeTodo({ id: "2", completed: true });
      const result = todoReducer([active, completed], { type: "CLEAR_COMPLETED" });

      expect(result).toHaveLength(1);
      expect(result[0].id).toBe("1");
    });

    test("未完了のTodoは残る", () => {
      const todos = [
        makeTodo({ id: "1", completed: false }),
        makeTodo({ id: "2", completed: true }),
        makeTodo({ id: "3", completed: false }),
      ];
      const result = todoReducer(todos, { type: "CLEAR_COMPLETED" });
      expect(result.map((t) => t.id)).toEqual(["1", "3"]);
    });

    test("完了済みが0件の場合は何も変わらない", () => {
      const todos = [makeTodo({ id: "1", completed: false })];
      const result = todoReducer(todos, { type: "CLEAR_COMPLETED" });
      expect(result).toHaveLength(1);
    });
  });

});
