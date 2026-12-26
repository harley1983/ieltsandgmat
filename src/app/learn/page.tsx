"use client";
import Link from "next/link";
import { useApp } from "@/components/Shell";
import { Heading, PageTitle, Win } from "@/components/ui";

type Guide = { title: string; facts: string; types: [string, string, string][] };
const GUIDE: Record<"en" | "vi", { intro: string; rules: string[]; sections: Guide[] }> = {
  en: {
    intro: "The GMAT has three sections of 45 minutes each, 64 questions in total, scored from 205 to 805. No calculator is allowed in Quantitative. An on-screen calculator is provided in Data Insights.",
    rules: ["You cannot skip ahead: answer each question to move on, so guess and flag when stuck.", "At the end of a section you may change up to three answers.", "Unfinished questions lower the score, so keep to about two minutes each."],
    sections: [
      { title: "Quantitative · 21 questions", facts: "Problem solving with arithmetic and algebra. No geometry and no data sufficiency.", types: [
        ["Problem solving", "Five options, one correct.", "Translate words into equations. Test small numbers, or work back from the options. Look for the trap answer that comes from stopping one step early."]] },
      { title: "Verbal · 23 questions", facts: "Reading Comprehension and Critical Reasoning.", types: [
        ["Critical Reasoning", "A short argument and a question: weaken, strengthen, assumption, explain or infer.", "Read the question first. Find the conclusion and the evidence, then name the gap between them. For assumptions, negate an option and see whether the argument collapses."],
        ["Reading Comprehension", "A passage with several questions on main idea, detail, inference and purpose.", "Note what each paragraph does. Return to the text for details. Reject options that go further than the author."]] },
      { title: "Data Insights · 20 questions", facts: "Five question types that mix maths, reading and data.", types: [
        ["Data Sufficiency", "A question and two statements: decide whether the information is enough, not what the answer is.", "Test statement 1 alone, then statement 2 alone, and only then both together."],
        ["Table Analysis", "A sortable table with Yes or No statements.", "Read the column headings first, then check one statement at a time."],
        ["Graphics Interpretation", "A chart with drop-down blanks.", "Check the axis units and what a percent is measured against."],
        ["Two-Part Analysis", "Two answers chosen from one list of options.", "Write the two conditions down and solve them together."],
        ["Multi-Source Reasoning", "Two or three tabs of text and data.", "Skim to learn where each fact lives, then look things up as needed."]] },
    ],
  },
  vi: {
    intro: "GMAT gồm ba phần, mỗi phần 45 phút, tổng 64 câu, thang điểm 205 đến 805. Phần Quantitative không được dùng máy tính. Data Insights có máy tính trên màn hình.",
    rules: ["Không được bỏ qua câu: phải chọn mới sang câu tiếp, nên hãy đoán và đánh dấu khi bí.", "Cuối mỗi phần được đổi tối đa ba đáp án.", "Bỏ dở câu sẽ bị trừ điểm, nên giữ khoảng hai phút mỗi câu."],
    sections: [
      { title: "Quantitative · 21 câu", facts: "Giải toán số học và đại số. Không có hình học và Data Sufficiency.", types: [
        ["Problem solving", "Năm lựa chọn, một đúng.", "Đổi lời văn thành phương trình. Thử số nhỏ hoặc thế ngược đáp án. Coi chừng đáp án bẫy khi dừng sớm một bước."]] },
      { title: "Verbal · 23 câu", facts: "Reading Comprehension và Critical Reasoning.", types: [
        ["Critical Reasoning", "Lập luận ngắn kèm câu hỏi: làm yếu, làm mạnh, giả định, giải thích hoặc suy luận.", "Đọc câu hỏi trước. Tìm kết luận và bằng chứng rồi chỉ ra khoảng trống. Với câu giả định, phủ định đáp án xem lập luận có sụp không."],
        ["Reading Comprehension", "Bài đọc với câu hỏi ý chính, chi tiết, suy luận, mục đích.", "Ghi nhớ vai trò từng đoạn. Quay lại bài để tìm chi tiết. Loại đáp án đi xa hơn tác giả."]] },
      { title: "Data Insights · 20 câu", facts: "Năm dạng kết hợp toán, đọc và dữ liệu.", types: [
        ["Data Sufficiency", "Một câu hỏi và hai dữ kiện: xét dữ kiện có đủ không, không cần tính ra đáp số.", "Xét riêng (1), rồi riêng (2), sau đó mới gộp cả hai."],
        ["Table Analysis", "Bảng sắp xếp được, trả lời Yes hoặc No.", "Đọc tiêu đề cột trước, kiểm tra từng nhận định."],
        ["Graphics Interpretation", "Biểu đồ và ô chọn.", "Xem đơn vị trục và phần trăm tính trên cái gì."],
        ["Two-Part Analysis", "Chọn hai đáp án từ một danh sách.", "Viết hai điều kiện và giải đồng thời."],
        ["Multi-Source Reasoning", "Hai đến ba thẻ văn bản và dữ liệu.", "Lướt để biết thông tin nằm đâu, cần gì tra đó."]] },
    ],
  },
};

export default function Learn() {
  const { t, settings } = useApp();
  const g = GUIDE[settings.lang];
  return (
    <div className="space-y-6">
      <PageTitle title={t("learn")} face="(｡•ᴗ•｡)" />
      <Win file="rules.txt" className="space-y-3"><p className="max-w-[68ch]">{g.intro}</p>
      <ul className="list-[square] space-y-1 pl-5">{g.rules.map((r) => <li key={r}>{r}</li>)}</ul></Win>
      {g.sections.map((s) => (
        <section key={s.title} className="space-y-3">
          <Heading>{s.title}</Heading><p className="text-muted">{s.facts}</p>
          {s.types.map(([name, what, how]) => (
            <details key={name} className="nb-card px-3"><summary className="cursor-pointer py-3 font-medium">{name}</summary><p>{what}</p><p className="py-2">{how}</p></details>
          ))}
        </section>
      ))}
      <Link className="btn" href="/session?exam=gmat&mode=diagnostic">{t("diagnostic")}</Link>
    </div>
  );
}
