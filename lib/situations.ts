import type { Situation, SituationId } from "@/types/phrase";

export const SITUATIONS: Situation[] = [
  { id: "airport", title: "공항·입국", description: "입국 심사, 수하물 수취, 공항 내 이동 안내" },
  { id: "hotel", title: "숙소", description: "체크인/체크아웃, 방 관련 요청, 프런트 문의" },
  { id: "restaurant", title: "식당·라멘", description: "주문, 메뉴 문의, 라멘집 특유의 표현(면 굵기, 토핑 등), 계산" },
  { id: "convenience-store", title: "편의점", description: "결제, 봉투·젓가락 필요 여부, 데우기 여부 등 점원과의 짧은 대화" },
  { id: "train", title: "지하철·JR", description: "표 구매, 환승 안내, 플랫폼·호선 문의" },
  { id: "shopping", title: "쇼핑·면세", description: "사이즈/색상 문의, 시착, 면세 수속, 포장 요청" },
  { id: "directions", title: "길 묻기", description: "목적지까지 가는 길, 거리/시간 묻기, 길 안내 알아듣기" },
  { id: "emergency", title: "아플 때·분실", description: "몸이 아플 때 증상 설명, 약국, 분실물 신고" },
];

export function getSituation(id: SituationId): Situation | undefined {
  return SITUATIONS.find((s) => s.id === id);
}
