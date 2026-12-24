// 站内 C1–C35：灵梦、魔理沙、米斯蒂娅的 Lv2 和 Lv3 各有一张，其他人两级共用一张；风神一扇的 Lv3 没有原片，不做演示
const single={1:2,2:3,4:2,5:3,21:2,22:3,26:2},boss=[3,6,8,10,12,14,16,18,20,23,25,27,29,31,33,35];
export const keys=Array.from({length:35},(_,i)=>i+1).flatMap(no=>boss.includes(no)?[no+'-4']:single[no]?[no+'-'+single[no]]:[no+'-2',no+'-3']);
