import type { TestDefinition } from '../../types/test'
import { DUAL_DESCRIPTION, DUAL_LAUNCH_AT, DUAL_QUESTIONS, DUAL_TEST_ID, DUAL_TITLE, DUAL_THUMBNAIL, DUAL_THUMBNAIL_SIZE } from './dual-content'

/** 원본 사주가 공개돼 있을 때만 같은 60종 원본 그림을 공유하는 비교 테스트를 제공한다. */
export function withSajuDual(tests: TestDefinition[], now = new Date()): TestDefinition[] {
  if (tests.some(test => test.id === DUAL_TEST_ID)) return tests
  const source = tests.find(test => test.id === 'saju-character-test' && test.resultTemplate === 'saju' && test.publishAt && Date.parse(test.publishAt) <= now.getTime())
  if (!source || Date.parse(DUAL_LAUNCH_AT) > now.getTime()) return tests
  const publishAt = new Date(Math.max(Date.parse(source.publishAt!), Date.parse(DUAL_LAUNCH_AT))).toISOString()
  return [{ ...source, id: DUAL_TEST_ID, title: DUAL_TITLE, description: DUAL_DESCRIPTION, publishAt,
    thumbnailCharacter: DUAL_THUMBNAIL, ogTitle: undefined, ogImage: DUAL_THUMBNAIL, ogImageWidth: DUAL_THUMBNAIL_SIZE, ogImageHeight: DUAL_THUMBNAIL_SIZE,
    resultLabel: '본캐와 부캐', questions: DUAL_QUESTIONS.map(question => ({ ...question, answers: question.answers.map(({ id, text }) => ({ id, text })) })),
  }, ...tests]
}
