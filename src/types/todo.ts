// フィルターの種類を表す型
// "all"=すべて表示、"active"=未完了のみ、"completed"=完了済みのみ
export type FilterType = "all" | "active" | "completed";

// 1件のTodoが持つデータの形を定義するインターフェース
export interface Todo {
  id: string;        // 各Todoを区別するための一意なID
  text: string;      // Todoの内容テキスト
  completed: boolean; // 完了しているかどうか（true=完了、false=未完了）
  createdAt: Date;   // 作成日時
}

// Todoの状態を変更するときに使う「命令」の種類を定義する型
// useReducerのdispatch関数に渡すオブジェクトの形を表している
export type TodoAction =
  | { type: "ADD_TODO"; payload: string }      // Todo追加（payloadは入力テキスト）
  | { type: "TOGGLE_TODO"; payload: string }   // 完了/未完了の切り替え（payloadはID）
  | { type: "DELETE_TODO"; payload: string }   // Todo削除（payloadはID）
  | { type: "CLEAR_COMPLETED" };               // 完了済みをすべて削除（payloadなし）
