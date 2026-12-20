// 狀態與可否進入的選項。要新增選項就加在這裡，顏色也在這裡改。
export const STATUS: Record<string, { label: string; color: string }> = {
  abandoned: { label: '廢墟', color: '#b5432f' },
  idle: { label: '閒置', color: '#d08a1a' },
  closed: { label: '歇業', color: '#8a6a3a' },
  converted: { label: '改建', color: '#4a6fa5' },
  demolished: { label: '已拆除', color: '#7d7d78' },
  active: { label: '營業中', color: '#3d8b4f' },
  public: { label: '公共開放', color: '#2a8a8a' },
  unknown: { label: '待確認', color: '#9a9c95' },
};

export const ACCESS: Record<string, string> = {
  exterior: '只能拍外觀',
  open: '可以進入',
  'no-entry': '禁止進入',
  ask: '需先詢問業者',
  unknown: '未確認',
};
