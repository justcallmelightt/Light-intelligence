export const CLARIFY_MESSAGE =
  "어떤 말을 하고 싶은지 잘 모르겠어. 궁금한 점이나 고민을 한 문장으로 적어줄래?";

export const CONTINUE_PROMPT =
  "방금 답이 중간에 끊겼어. 끊긴 부분부터 이어서 답해줘.";

/**
 * 글자·숫자·이모지가 하나도 없으면 의도를 알 수 없는 입력으로 본다.
 * 대화 중에 보낸 "?"나 "!"는 앞선 답에 대한 반응이므로 그대로 보낸다.
 */
export const needsClarification = (content: string, hasConversation: boolean) => {
  if (/[\p{L}\p{N}\p{Extended_Pictographic}]/u.test(content)) return false;
  return !(hasConversation && /[?!？！]/u.test(content));
};

/** 스트림이 정상 종료 신호 없이 끝났거나 길이 제한 등으로 멈췄는지 확인한다. */
export const isIncompleteFinish = (finishReason: unknown) => finishReason !== "stop";
