// Квал-лиды по дням и кампаниям Меты (только чтение). Правило: lib/qual.js, docs/qual-lead-rule.md
// node scripts/qual-by-campaign.js [YYYY-MM-DD]   (с какой даты создания сделок; по умолчанию 2026-10-13)
//
// Привязка сделки к кампании: поле «ID кампании Меты» (997694, формат c:123…) или utm_campaign (907607).
// Сделки без такой метки (сайт/Telegram без UTM) в таблицу не попадают и выводятся отдельной строкой.
const { get, getAll, dayStart, madridDay } = require('../lib/amo');
const { PIPELINE_SALES, qualStageIds } = require('../lib/qual');

const F_META_CAMPAIGN = 997694;
const F_UTM_CAMPAIGN = 907607;

// ID кампании Меты -> название строки в листе «Лог» (лист «Легенда» в таблице отчётности)
const CAMPAIGNS = {
  '120250020917190716': 'HADI1 · диагностика (форма и Telegram)',
  '120250100967830716': 'HADI1 · диагностика (форма и Telegram) · копия',
  '120250035785430716': 'HD1 · консультация · Испания',
  '120250051068930716': 'HD1 · консультация · Европа (копия)',
  '120250150026410716': 'HD1 · консультация · Европа (копия 2)',
  '120250050257000716': 'HADI2 · пробный 20 € · Европа',
  '120250247292330716': 'HADI2 · пробный 20 € · Европа (копия)',
  '120250151226340716': 'HADI3 · вовлечение · Рилсы + карусель · Европа',
  '120250211177360716': 'HADI1 · диагностика · новый сайт probnyi_2026_target',
  '120250303705720716': 'HADI4 · лиды · видео-рилсы + CTA диагностика · сайт probnyi_2026_target',
  '120250368860840716': 'HADI4 · лиды · видео-рилсы + CTA диагностика · сайт probnyi_2026_target',
  '120250526110980716': 'HADI4 · лиды · видео-рилсы + CTA диагностика · сайт probnyi_2026_target',
  '120250588844550716': 'HADI4 · лиды · видео-рилсы + CTA диагностика · сайт probnyi_2026_target',
  '120250456714420716': 'HD5 · BF2026 · лид-форма · карусели · Испания',
  '120250526115500716': 'HD5 · BF2026 · лид-форма · карусели · Испания',
  '120250549282140716': 'HD5 · BF2026 · лид-форма · карусели · Испания',
  '120250526022750716': 'HD5 · BF2026 · сайт-TG · карусели · Испания',
};

const digits = v => String(v ?? '').replace(/\D/g, '');
const field = (l, id) => l.custom_fields_values?.find(c => c.field_id === id)?.values?.[0]?.value;
const campaignId = l => [digits(field(l, F_META_CAMPAIGN)), digits(field(l, F_UTM_CAMPAIGN))].find(id => CAMPAIGNS[id]) ?? null;

(async () => {
  const from = process.argv[2] ?? '2026-10-13';
  const pipeline = await get(`leads/pipelines/${PIPELINE_SALES}`);
  const qual = qualStageIds(pipeline._embedded.statuses);
  const leads = await getAll(`leads?filter[created_at][from]=${dayStart(from)}&filter[pipeline_id]=${PIPELINE_SALES}`, 'leads');

  const rows = {};
  let noCampaign = 0, noCampaignQual = 0;
  for (const l of leads) {
    const id = campaignId(l), isQual = qual.has(l.status_id);
    if (!id) { noCampaign++; if (isQual) noCampaignQual++; continue; }
    const key = madridDay(l.created_at) + ' | ' + CAMPAIGNS[id];
    const r = (rows[key] ??= { сделок: 0, квал: 0 });
    r.сделок++;
    if (isQual) r.квал++;
  }
  console.table(Object.fromEntries(Object.entries(rows).sort()));
  console.log(`Всего сделок в воронке с ${from}: ${leads.length}; без привязки к кампании: ${noCampaign} (из них квал: ${noCampaignQual})`);
})().catch(e => { console.error(e.message); process.exit(1); });
