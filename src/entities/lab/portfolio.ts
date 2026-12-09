import type { Bilingual } from '@/shared/i18n';

/**
 * Корпоративные ИИ-продукты, которыми Қанат руководил у работодателя (КТЖ).
 * Это опыт основателя, а не проекты или клиенты minders lab. Без показателей использования и скриншотов.
 */
const b = (ru: string, en: string): Bilingual => ({ ru, en });
export interface PortfolioGroup { id: string; icon: 'products' | 'agents' | 'evaluation' | 'process' | 'documents' | 'models'; title: Bilingual; items: { name: Bilingual; text: Bilingual }[] }

export const PORTFOLIO: PortfolioGroup[] = [
  { id: 'platforms', icon: 'products', title: b('Платформы', 'Platforms'), items: [
    { name: b('SDR Smart Data Rail', 'SDR Smart Data Rail'), text: b('Операционная обстановка на железнодорожной сети: карта, история и прогноз.', 'Live operations picture of the rail network: map, history and forecast.') },
    { name: b('KTZ Apps', 'KTZ Apps'), text: b('Конструктор рабочих приложений по описанию процесса.', 'Builds work apps from a plain-language process description.') },
    { name: b('IT Hub', 'IT Hub'), text: b('Хранилище материалов проекта, процессы, ТЗ и расчёт бюджета.', 'Project workspace: documents, processes, specs and budgeting.') }
  ] },
  { id: 'assistants', icon: 'agents', title: b('ИИ-ассистенты', 'AI assistants'), items: [
    { name: b('ChatKTZ', 'ChatKTZ'), text: b('Корпоративная платформа для работы с языковыми моделями.', 'Enterprise platform for working with language models.') },
    { name: b('Тілмаш', 'Тілмаш'), text: b('Перевод текстов и документов на трёх языках.', 'Text and document translation across three languages.') },
    { name: b('Semafor', 'Semafor'), text: b('Проверка технических спецификаций для закупок.', 'Checks technical specifications for procurement.') },
    { name: b('Ассистент поездной бригады', 'Train crew assistant'), text: b('Ответы на вопросы бригады со ссылкой на норму.', 'Answers crew questions with a reference to the rule.') },
    { name: b('Assistant CKM', 'Assistant CKM'), text: b('Сверка заявок на корректировку плана закупок.', 'Reconciles requests to amend the procurement plan.') },
    { name: b('MeetingKTZ', 'MeetingKTZ'), text: b('Расшифровка совещаний с репликами и таймкодами.', 'Meeting transcripts with speakers and timecodes.') }
  ] },
  { id: 'experts', icon: 'evaluation', title: b('ИИ-эксперты', 'AI experts'), items: [
    { name: b('Эксперты для Совета директоров', 'Board experts'), text: b('Экспертиза материалов к заседаниям по четырём направлениям.', 'Reviews board materials across four areas of expertise.') },
    { name: b('SafeRail · TrafficSafety', 'SafeRail · TrafficSafety'), text: b('Анализ происшествий и нарушений по данным подразделений.', 'Incident and violation analysis from operational data.') },
    { name: b('Expert Strategist', 'Expert Strategist'), text: b('Стратегия, ESG и ключевые показатели.', 'Strategy, ESG and key performance indicators.') },
    { name: b('CostTrack', 'CostTrack'), text: b('Операционно-финансовая отчётность: проверка данных и анализ расходов.', 'Operating and financial reporting: data checks and cost analysis.') }
  ] },
  { id: 'analytics', icon: 'process', title: b('Аналитика', 'Analytics'), items: [
    { name: b('EDI tracker', 'EDI tracker'), text: b('Проверка электронных накладных и поездных ведомостей.', 'Checks electronic waybills and train documents.') },
    { name: b('Расписание поездов', 'Train timetable'), text: b('Прибытие и отправление по вокзалам, фактическое движение.', 'Arrivals and departures by station, with actual running times.') },
    { name: b('ОКО', 'OKO'), text: b('Архитектурный портал и цифровая модель компании.', 'Architecture portal and a digital model of the company.') }
  ] },
  { id: 'apps', icon: 'documents', title: b('Приложения', 'Applications'), items: [
    { name: b('KTZ-BA', 'KTZ-BA'), text: b('Моделирование бизнес-процессов по описанию или нормативному документу.', 'Models business processes from a description or a regulation.') },
    { name: b('Генератор ТЗ и ТРП', 'Spec generator'), text: b('Готовит техническое задание и технорабочий проект по стандарту.', 'Drafts technical specifications and design documents to standard.') }
  ] },
  { id: 'research', icon: 'models', title: b('Исследования', 'Research'), items: [
    { name: b('Bolzhau', 'Bolzhau'), text: b('Инструменты для казахского языка: текст, распознавание речи и перевод.', 'Tools for the Kazakh language: text, speech recognition and translation.') }
  ] }
];
