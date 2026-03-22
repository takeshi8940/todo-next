/**
 * TodoPage のUIテスト（React Testing Library）
 *
 * 「ユーザーが実際にどう操作するか」を基準にテストする。
 * 実装の内部詳細（stateの値など）ではなく、画面に表示されるものを検証する。
 */

import "@testing-library/jest-dom";
import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import TodoPage from "@/app/page";

// crypto.randomUUID が jsdom に存在しない場合のモック
beforeAll(() => {
  let count = 0;
  Object.defineProperty(globalThis, "crypto", {
    value: { randomUUID: () => `uuid-${++count}` },
    configurable: true,
  });
});

// ══════════════════════════════════════════════════════════════════════════════
describe("TodoPage", () => {

  // ── 初期表示 ──────────────────────────────────────────────────────────────
  describe("初期表示", () => {
    test("タイトル『Todoリスト』が表示される", () => {
      render(<TodoPage />);
      expect(screen.getByText("Todoリスト")).toBeInTheDocument();
    });

    test("初期Todoが3件表示される", () => {
      render(<TodoPage />);
      expect(screen.getByText("Next.jsで素晴らしいアプリを作る")).toBeInTheDocument();
      expect(screen.getByText("Tailwind CSSで美しくスタイリングする")).toBeInTheDocument();
      expect(screen.getByText("本番環境にデプロイする")).toBeInTheDocument();
    });

    test("テキスト入力欄が表示される", () => {
      render(<TodoPage />);
      expect(screen.getByPlaceholderText("やることを入力してください")).toBeInTheDocument();
    });

    test("フィルタータブ（すべて・未完了・完了済み）が表示される", () => {
      render(<TodoPage />);
      expect(screen.getByRole("button", { name: "すべて" })).toBeInTheDocument();
      expect(screen.getByRole("button", { name: "未完了" })).toBeInTheDocument();
      expect(screen.getByRole("button", { name: "完了済み" })).toBeInTheDocument();
    });
  });

  // ── Todo追加 ──────────────────────────────────────────────────────────────
  describe("Todo追加", () => {
    test("テキストを入力して追加ボタンを押すとTodoが追加される", async () => {
      const user = userEvent.setup();
      render(<TodoPage />);

      const input = screen.getByPlaceholderText("やることを入力してください");
      await user.type(input, "新しいタスク");
      await user.click(screen.getByRole("button", { name: "追加" }));

      expect(screen.getByText("新しいタスク")).toBeInTheDocument();
    });

    test("Enterキーを押してもTodoが追加される", async () => {
      const user = userEvent.setup();
      render(<TodoPage />);

      const input = screen.getByPlaceholderText("やることを入力してください");
      await user.type(input, "Enterで追加{Enter}");

      expect(screen.getByText("Enterで追加")).toBeInTheDocument();
    });

    test("追加後は入力欄がクリアされる", async () => {
      const user = userEvent.setup();
      render(<TodoPage />);

      const input = screen.getByPlaceholderText("やることを入力してください") as HTMLInputElement;
      await user.type(input, "タスク");
      await user.click(screen.getByRole("button", { name: "追加" }));

      expect(input.value).toBe("");
    });

    test("空欄のまま追加ボタンはdisabledになっている", () => {
      render(<TodoPage />);
      const addButton = screen.getByRole("button", { name: "追加" });
      expect(addButton).toBeDisabled();
    });
  });

  // ── フィルター ────────────────────────────────────────────────────────────
  describe("フィルター", () => {
    test("『未完了』タブで未完了のTodoだけ表示される", async () => {
      const user = userEvent.setup();
      render(<TodoPage />);

      await user.click(screen.getByRole("button", { name: "未完了" }));

      // 初期データで完了済みは「Tailwind CSS...」のみ
      expect(screen.getByText("Next.jsで素晴らしいアプリを作る")).toBeInTheDocument();
      expect(screen.queryByText("Tailwind CSSで美しくスタイリングする")).not.toBeInTheDocument();
    });

    test("『完了済み』タブで完了済みのTodoだけ表示される", async () => {
      const user = userEvent.setup();
      render(<TodoPage />);

      await user.click(screen.getByRole("button", { name: "完了済み" }));

      expect(screen.getByText("Tailwind CSSで美しくスタイリングする")).toBeInTheDocument();
      expect(screen.queryByText("Next.jsで素晴らしいアプリを作る")).not.toBeInTheDocument();
    });
  });

  // ── Todo削除 ──────────────────────────────────────────────────────────────
  describe("Todo削除", () => {
    test("削除ボタンを押すとTodoが消える", async () => {
      // フェイクタイマーを使って setTimeout を即座に進める
      jest.useFakeTimers();
      const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
      render(<TodoPage />);

      const deleteButtons = screen.getAllByRole("button", { name: "削除" });
      await user.click(deleteButtons[0]);

      // 削除アニメーション（180ms）をスキップ
      const { act } = await import("@testing-library/react");
      act(() => jest.advanceTimersByTime(200));

      expect(screen.queryByText("Next.jsで素晴らしいアプリを作る")).not.toBeInTheDocument();

      jest.useRealTimers();
    });
  });

  // ── 完了済み一括削除 ───────────────────────────────────────────────────────
  describe("完了済みを削除", () => {
    test("『完了済みを削除』ボタンで完了済みTodoがすべて消える", async () => {
      const user = userEvent.setup();
      render(<TodoPage />);

      const clearBtn = screen.getByRole("button", { name: "完了済みを削除" });
      await user.click(clearBtn);

      expect(screen.queryByText("Tailwind CSSで美しくスタイリングする")).not.toBeInTheDocument();
      // 未完了は残る
      expect(screen.getByText("Next.jsで素晴らしいアプリを作る")).toBeInTheDocument();
    });
  });

  // ── 進捗バー ──────────────────────────────────────────────────────────────
  describe("進捗状況", () => {
    test("進捗状況のラベルが表示される", () => {
      render(<TodoPage />);
      expect(screen.getByText("進捗状況")).toBeInTheDocument();
    });

    test("完了率がパーセントで表示される（初期: 1/3完了 = 33%）", () => {
      render(<TodoPage />);
      expect(screen.getByText("33%")).toBeInTheDocument();
    });
  });

});
