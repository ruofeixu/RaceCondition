/**
 * 贯穿全局的关键角色（§12.4）。
 * 角色的跨事件状态（如 Elena 的不满度）由 flags 管理，这里仅存静态元数据。
 */

export interface Character {
  id: string;
  name: string;
  role: string;
  /** 立场速写，用于事件文案与 UI 提示 */
  stance: string;
}

export const CHARACTERS: Character[] = [
  {
    id: 'sarah_chen',
    name: 'Sarah Chen',
    role: 'Helix Labs CEO',
    stance: '始终倾向合作，会主动联系玩家；持续拒绝合作会让她失望。',
  },
  {
    id: 'zhang_wei',
    name: '张维',
    role: '鸿蒙智能首席科学家',
    stance: '立场复杂——"我们不是不想合作，我们是不能。"',
  },
  {
    id: 'marcus_reed',
    name: 'Marcus Reed',
    role: 'ApexAI CEO',
    stance: '纯加速派，会挑衅玩家、嘲讽对齐投入。',
  },
  {
    id: 'elena_vasquez',
    name: 'Dr. Elena Vasquez',
    role: '玩家公司对齐研究主管',
    stance: '内部良心，会写公开信；被忽视太多次会离职。',
  },
  {
    id: 'bureaucrat',
    name: '监管者',
    role: '多国监管机构代表',
    stance: '永远滞后于现实，但握有真实权力。',
  },
];
