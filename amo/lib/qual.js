// Правило квал-лида (утверждено владельцем, 25.11.2026). Описание: docs/qual-lead-rule.md
//
// Квал-лид: сделка воронки «ОТДЕЛ ПРОДАЖ» (id 8970246) на этапе от «Видеодиагностика»
// и дальше по порядку этапов, кроме «Закрыто и не реализовано» (id 143).
// «Успешно реализовано» (id 142) считается квалом.
// Считаем по ТЕКУЩЕМУ этапу сделки, привязка к дню по дате СОЗДАНИЯ сделки (Мадрид).
//
// Чтобы изменить правило, поправьте QUAL_FROM_SORT или EXCLUDED_STATUS_IDS.

const PIPELINE_SALES = 8970246;
const QUAL_FROM_SORT = 40; // sort этапа «Видеодиагностика» (id 83081038)
const EXCLUDED_STATUS_IDS = [143]; // «Закрыто и не реализовано»

// stages — массив этапов воронки из GET /leads/pipelines/8970246 (_embedded.statuses)
function qualStageIds(stages) {
  return new Set(
    stages.filter(s => s.sort >= QUAL_FROM_SORT && !EXCLUDED_STATUS_IDS.includes(s.id)).map(s => s.id)
  );
}

module.exports = { PIPELINE_SALES, QUAL_FROM_SORT, EXCLUDED_STATUS_IDS, qualStageIds };
