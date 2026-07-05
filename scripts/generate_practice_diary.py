from pathlib import Path
from html import escape

from docx import Document
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_CELL_VERTICAL_ALIGNMENT
from docx.shared import Cm, Pt


ROOT = Path(__file__).resolve().parents[1]
OUT_DIR = ROOT / "docs" / "practice"


PROFILE = {
    "student": "Дубовской Кирилл",
    "group": "__________",
    "course": "___",
    "faculty": "факультета компьютерных наук",
    "practice_type": "учебной практики",
    "company": "ООО \"Сёрф Студио\"",
    "period": "с __.__.2026 по __.__.2026",
    "project": "клиентское приложение \"Картинг-центр Апекс\"",
}


TASKS = [
    "Изучить бриф заказчика по проекту \"Картинг-центр Апекс\" и выделить границы MVP.",
    "Сформировать требования, user stories и основные пользовательские сценарии.",
    "Описать архитектурный план клиентского приложения и API-контракт.",
    "Реализовать клиентское приложение с просмотром слотов, записью на заезд и разделом \"Мои записи\".",
    "Добавить обработку прокатной экипировки, отмены записи и оценки маршала.",
    "Подготовить тест-кейсы, провести ручную проверку, найти и исправить баги.",
    "Оформить проектные артефакты, историю промптов и загрузить результат в GitHub.",
]


CALENDAR = [
    ("1", "Изучение брифа заказчика и уточнение границ проекта", "Проанализирован бриф, определен скоуп: клиентское приложение и API для него."),
    ("2", "Формирование требований к MVP", "Подготовлены user stories, основные сценарии и функциональные требования."),
    ("3", "Проектирование архитектуры и API-контракта", "Описаны сущности: слот, бронь, маршал, оценка; подготовлен API-контракт."),
    ("4", "Подготовка структуры проекта и mock API", "Создан каркас проекта, демо-данные и слой mock API."),
    ("5", "Реализация списка слотов и фильтров", "Реализован просмотр доступных заездов, фильтры по дате и трассе."),
    ("6", "Реализация записи на заезд", "Добавлена форма бронирования с именем, телефоном и выбором экипировки."),
    ("7", "Реализация раздела \"Мои записи\"", "Добавлены статусы броней, отображение отмены центром и возможность отмены клиентом."),
    ("8", "Реализация оценки маршала", "Добавлен диалог оценки маршала после завершенного заезда."),
    ("9", "Тестирование и исправление багов", "Подготовлены тест-кейсы, исправлены ошибки поздней отмены и учета прокатной экипировки."),
    ("10", "Финальное оформление и публикация", "Оформлены документы, журнал промптов, выполнены коммиты и публикация на GitHub."),
]


REPORT_TEXT = [
    "В ходе практики был выполнен учебный проект по разработке клиентского приложения для картинг-центра \"Апекс\". Работа началась с анализа сырого брифа заказчика, в котором были описаны проблемы ручной записи клиентов на заезды, необходимость контроля свободных картов, прокатной экипировки, отмен и оценки маршалов.",
    "На этапе анализа были сформулированы требования к MVP, user stories и основные сценарии использования. В скоуп проекта вошла только роль клиента: просмотр свободных слотов, запись на заезд, выбор прокатной экипировки, просмотр своих записей, отмена записи и оценка маршала. Админка, интерфейс маршала и формирование расписания были вынесены за пределы текущей поставки.",
    "На этапе проектирования была подготовлена архитектура клиентского приложения и API-контракт. Существующий backend был рассмотрен как black-box источник истины, отвечающий за расписание, маршалов и атомарную проверку свободных мест. Для учебной реализации был создан mock API, имитирующий ответы backend.",
    "В рамках разработки было реализовано мобильное web-приложение без тяжелого framework. Пользователь может увидеть доступные заезды на ближайшие 7 дней, отфильтровать их по дате и трассе, записаться на заезд, выбрать прокатную экипировку и посмотреть свои записи. Также реализованы сценарии отмены записи, отображения отмены центром и оценки маршала.",
    "Для проверки качества были подготовлены тест-кейсы и автотесты бизнес-логики. В процессе тестирования были выявлены и исправлены баги: поздняя отмена записи, некорректный учет прокатной экипировки и риск повторной записи на отмененный центром слот. По каждому багу был оформлен отдельный markdown-документ.",
    "Итогом практики стал оформленный проект с требованиями, архитектурой, тест-кейсами, документами по задачам и багам, журналом промптов для работы с ИИ, рабочим приложением и историей коммитов. Проект был опубликован в репозитории GitHub.",
]


REVIEW_TEXT = (
    "Студент {student} проходил {practice_type} на базе {company} {period}. "
    "В ходе практики студент работал над учебным проектом {project}: анализировал бриф заказчика, "
    "формулировал требования к MVP, проектировал API-контракт, реализовывал клиентское приложение, "
    "готовил тест-кейсы и исправлял найденные дефекты. "
    "Студент выполнил поставленные задачи в полном объеме, проявил самостоятельность, внимательность к требованиям "
    "и умение применять инструменты разработки и тестирования. "
    "Работа заслуживает положительной оценки."
).format(**PROFILE)


def set_normal_style(document: Document) -> None:
    style = document.styles["Normal"]
    style.font.name = "Times New Roman"
    style.font.size = Pt(12)
    section = document.sections[0]
    section.top_margin = Cm(2)
    section.bottom_margin = Cm(2)
    section.left_margin = Cm(3)
    section.right_margin = Cm(1.5)


def add_center(document: Document, text: str, bold: bool = False, size: int = 12) -> None:
    paragraph = document.add_paragraph()
    paragraph.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run = paragraph.add_run(text)
    run.bold = bold
    run.font.size = Pt(size)


def add_heading(document: Document, text: str) -> None:
    paragraph = document.add_paragraph()
    paragraph.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run = paragraph.add_run(text.upper())
    run.bold = True
    run.font.size = Pt(14)


def add_table(document: Document, headers: list[str], rows: list[tuple[str, ...]]) -> None:
    table = document.add_table(rows=1, cols=len(headers))
    table.alignment = WD_TABLE_ALIGNMENT.CENTER
    table.style = "Table Grid"
    header_cells = table.rows[0].cells
    for index, header in enumerate(headers):
        header_cells[index].text = header
        header_cells[index].vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.CENTER
        for paragraph in header_cells[index].paragraphs:
            paragraph.alignment = WD_ALIGN_PARAGRAPH.CENTER
            for run in paragraph.runs:
                run.bold = True
    for row in rows:
        cells = table.add_row().cells
        for index, value in enumerate(row):
            cells[index].text = value
            cells[index].vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.TOP


def build_docx() -> Path:
    document = Document()
    set_normal_style(document)

    add_center(document, "МИНИСТЕРСТВО НАУКИ И ВЫСШЕГО ОБРАЗОВАНИЯ РФ", True, 11)
    add_center(document, "________________________________________________________", False, 11)
    add_center(document, "ДНЕВНИК", True, 18)
    add_center(document, "прохождения практики", True, 14)
    document.add_paragraph()
    add_center(document, PROFILE["student"], True, 14)
    add_center(document, f"студента {PROFILE['course']} курса, группы {PROFILE['group']}", False, 12)
    add_center(document, PROFILE["faculty"], False, 12)
    document.add_paragraph()
    for label, value in [
        ("Вид практики", PROFILE["practice_type"]),
        ("Место прохождения практики", PROFILE["company"]),
        ("Период практики", PROFILE["period"]),
        ("Тема проекта", PROFILE["project"]),
        ("Руководитель практики от организации", "____________________________"),
        ("Руководитель практики от университета", "____________________________"),
    ]:
        document.add_paragraph(f"{label}: {value}")
    document.add_page_break()

    add_heading(document, "Индивидуальное задание")
    for task in TASKS:
        document.add_paragraph(task, style="List Number")
    document.add_page_break()

    add_heading(document, "Календарный план прохождения практики")
    add_table(document, ["День", "Содержание работы", "Результат"], CALENDAR)
    document.add_page_break()

    add_heading(document, "Ежедневные записи")
    add_table(
        document,
        ["Дата", "Краткое содержание выполненной работы", "Отметка руководителя"],
        [("__.__.2026", work, "__________") for _, work, _ in CALENDAR],
    )
    document.add_page_break()

    add_heading(document, "Краткий отчет о выполненной работе")
    for paragraph_text in REPORT_TEXT:
        paragraph = document.add_paragraph(paragraph_text)
        paragraph.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY

    document.add_paragraph()
    document.add_paragraph("Ссылка на репозиторий: https://github.com/kirilld60skoi/apex-karting-client")
    document.add_page_break()

    add_heading(document, "Заключение")
    conclusion = (
        "В результате прохождения практики были закреплены навыки анализа требований, проектирования API, "
        "разработки клиентского приложения, подготовки тест-кейсов, поиска и исправления дефектов, "
        "а также оформления проектной документации. Поставленные задачи выполнены."
    )
    document.add_paragraph(conclusion).alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
    document.add_paragraph()
    document.add_paragraph("Подпись студента: ____________________")
    document.add_paragraph("Дата: __.__.2026")
    document.add_page_break()

    add_heading(document, "Отзыв о прохождении практики")
    document.add_paragraph("Реквизиты предприятия ____________________ № ____________")
    document.add_paragraph("Дата отзыва __.__.2026     исх. № документа ____________")
    document.add_paragraph()
    document.add_paragraph(REVIEW_TEXT).alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
    document.add_paragraph()
    document.add_paragraph("Руководитель практики от предприятия ____________________ /____________________/")
    document.add_paragraph("Руководитель предприятия ____________________ /____________________/")
    document.add_paragraph("М.П.")

    output = OUT_DIR / "Дневник_практики_Дубовской_Кирилл_Апекс.docx"
    document.save(output)
    return output


def build_html() -> Path:
    css = """
      @page { size: A4; margin: 20mm 15mm 20mm 25mm; }
      body { font-family: "Times New Roman", serif; font-size: 14pt; line-height: 1.35; color: #111; }
      h1, h2 { text-align: center; }
      h1 { font-size: 22pt; margin-top: 80px; }
      h2 { font-size: 16pt; margin-top: 0; text-transform: uppercase; }
      .center { text-align: center; }
      .page { page-break-after: always; }
      table { width: 100%; border-collapse: collapse; margin-top: 16px; }
      th, td { border: 1px solid #111; padding: 6px; vertical-align: top; }
      th { text-align: center; font-weight: bold; }
      p { text-align: justify; }
      .signature p { text-align: left; }
    """
    task_items = "".join(f"<li>{escape(task)}</li>" for task in TASKS)
    calendar_rows = "".join(
        f"<tr><td>{escape(day)}</td><td>{escape(work)}</td><td>{escape(result)}</td></tr>"
        for day, work, result in CALENDAR
    )
    diary_rows = "".join(
        f"<tr><td>__.__.2026</td><td>{escape(work)}</td><td>__________</td></tr>"
        for _, work, _ in CALENDAR
    )
    report_paragraphs = "".join(f"<p>{escape(text)}</p>" for text in REPORT_TEXT)
    html = f"""<!doctype html>
<html lang="ru">
<head>
  <meta charset="utf-8" />
  <title>Дневник практики - Апекс</title>
  <style>{css}</style>
</head>
<body>
  <section class="page center">
    <p><b>МИНИСТЕРСТВО НАУКИ И ВЫСШЕГО ОБРАЗОВАНИЯ РФ</b></p>
    <p>________________________________________________________</p>
    <h1>ДНЕВНИК</h1>
    <h2>прохождения практики</h2>
    <p><b>{escape(PROFILE["student"])}</b></p>
    <p>студента {escape(PROFILE["course"])} курса, группы {escape(PROFILE["group"])}</p>
    <p>{escape(PROFILE["faculty"])}</p>
    <br />
    <p>Вид практики: {escape(PROFILE["practice_type"])}</p>
    <p>Место прохождения практики: {escape(PROFILE["company"])}</p>
    <p>Период практики: {escape(PROFILE["period"])}</p>
    <p>Тема проекта: {escape(PROFILE["project"])}</p>
    <p>Руководитель практики от организации: ____________________________</p>
    <p>Руководитель практики от университета: ____________________________</p>
  </section>

  <section class="page">
    <h2>Индивидуальное задание</h2>
    <ol>{task_items}</ol>
  </section>

  <section class="page">
    <h2>Календарный план прохождения практики</h2>
    <table><thead><tr><th>День</th><th>Содержание работы</th><th>Результат</th></tr></thead><tbody>{calendar_rows}</tbody></table>
  </section>

  <section class="page">
    <h2>Ежедневные записи</h2>
    <table><thead><tr><th>Дата</th><th>Краткое содержание выполненной работы</th><th>Отметка руководителя</th></tr></thead><tbody>{diary_rows}</tbody></table>
  </section>

  <section class="page">
    <h2>Краткий отчет о выполненной работе</h2>
    {report_paragraphs}
    <p>Ссылка на репозиторий: https://github.com/kirilld60skoi/apex-karting-client</p>
  </section>

  <section class="page">
    <h2>Заключение</h2>
    <p>В результате прохождения практики были закреплены навыки анализа требований, проектирования API, разработки клиентского приложения, подготовки тест-кейсов, поиска и исправления дефектов, а также оформления проектной документации. Поставленные задачи выполнены.</p>
    <div class="signature">
      <p>Подпись студента: ____________________</p>
      <p>Дата: __.__.2026</p>
    </div>
  </section>

  <section>
    <h2>Отзыв о прохождении практики</h2>
    <p>Реквизиты предприятия ____________________ № ____________</p>
    <p>Дата отзыва __.__.2026     исх. № документа ____________</p>
    <p>{escape(REVIEW_TEXT)}</p>
    <br />
    <p>Руководитель практики от предприятия ____________________ /____________________/</p>
    <p>Руководитель предприятия ____________________ /____________________/</p>
    <p>М.П.</p>
  </section>
</body>
</html>
"""
    output = OUT_DIR / "Дневник_практики_Дубовской_Кирилл_Апекс.html"
    output.write_text(html, encoding="utf-8")
    return output


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    docx_path = build_docx()
    html_path = build_html()
    print(docx_path)
    print(html_path)


if __name__ == "__main__":
    main()

