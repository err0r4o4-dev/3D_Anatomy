// Thai UI copy. Anatomical names are NOT translated here: Thai terms need a cited source
// (see .claude/skills/writing-anatomy-content). Disclaimer texts are fixed by DESIGN.md.

export const TH = {
  appTitle: 'กายวิภาคสามมิติ',
  scaleNav: 'ระดับสเกล',
  levels: { body: 'ร่างกาย', gross: 'กล้ามเนื้อ' },
  review: { reviewed: 'ตรวจสอบแล้ว', unreviewed: 'ยังไม่ผ่านการตรวจทาน' },
  rights: { verified: 'สิทธิ์การใช้งาน: ยืนยันแล้ว', pending: 'สิทธิ์การใช้งาน: รอยืนยัน', blocked: 'สิทธิ์การใช้งาน: ติดปัญหา' },
  scale: { mm: 'หน่วย: มม. (ตามแหล่งข้อมูล)', um: 'หน่วย: ไมโครเมตร (ตามแหล่งข้อมูล)', nm: 'หน่วย: นาโนเมตร (ตามแหล่งข้อมูล)', schematic: 'แผนภาพ ไม่ตามมาตราส่วน' },
  sourceLabel: 'แหล่งที่มา',
  schematicDisclaimerTh: 'แบบจำลองเชิงแผนภาพเพื่อการศึกษา ยังไม่ได้ตรวจสอบความถูกต้องทางกายวิภาคและขนาดจริง ไม่ใช้เพื่อการรักษา',
  schematicDisclaimerEn:
    'Educational schematic prototype. Anatomical accuracy and physical scale have not been verified. Not for clinical use.',
  footerDisclaimer: 'เพื่อการศึกษาเท่านั้น ไม่ใช้เพื่อการวินิจฉัยหรือรักษา · Educational use only. Not for clinical use.',
  unavailable: {
    'no-asset': 'ยังไม่มีโมเดลที่ผ่านการตรวจสอบ',
    'rights-blocked': 'โมเดลนี้ติดปัญหาสิทธิ์การใช้งาน',
    'not-cleared-for-production': 'โมเดลนี้ยังรอยืนยันสิทธิ์การใช้งาน จึงไม่แสดงในเวอร์ชันเผยแพร่',
  },
  loading: 'กำลังโหลดโมเดล…',
  loadError: 'โหลดโมเดลไม่สำเร็จ',
  retry: 'ลองใหม่',
  search: 'ค้นหาโครงสร้าง',
  structures: 'โครงสร้าง',
  hide: 'ซ่อน',
  show: 'แสดง',
  isolate: 'แยกส่วน',
  showAll: 'แสดงทั้งหมด',
  drillDown: 'เจาะลึก',
  unnamed: 'ไม่มีชื่อที่ตรวจสอบแล้ว',
  noThaiTerm: 'ยังไม่มีชื่อภาษาไทยที่อ้างอิงได้',
  selectPrompt: 'เลือกโครงสร้างจากโมเดลหรือรายการ',
  nodeId: 'รหัสชิ้นส่วน',
  nameSource: 'ชื่ออังกฤษจาก BodyParts3D (ยังไม่ผ่านการตรวจทาน)',
} as const;
