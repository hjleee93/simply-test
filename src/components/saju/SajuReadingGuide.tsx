import { pillarName } from '../../lib/saju/engine.mjs'
import type { SajuReading } from '../../lib/saju/engine.mjs'
import { TEN_GOD_PROFILES } from '../../lib/saju/interpretation.mjs'
import type { BasicInterpretation } from '../../lib/saju/interpretation.mjs'

const PILLAR_LABELS = [
  ['태어난 해', '연주'], ['태어난 달', '월주'], ['태어난 날', '일주'], ['태어난 시간', '시주'],
]

export default function SajuReadingGuide({ basic, full }: { basic: BasicInterpretation; full: SajuReading | null }) {
  const role = TEN_GOD_PROFILES[basic.principalRole]
  return <>
    <p className="text-sm leading-relaxed">태어난 날을 사주 방식으로 나타낸 이름은 <strong>{basic.dayName}</strong>예요. 이 이름을 기준으로 60종 중 하나를 나의 기본 캐릭터로 골라요.</p>
    <div className="mt-3 rounded-xl bg-cream-dark/40 p-3 text-sm leading-relaxed">
      <p>이 캐릭터의 바탕은 ‘{basic.image}’의 이미지예요.</p>
      <p className="mt-2">‘{basic.principalRole}’이라는 사주 관계는 <strong>{role.strength}</strong>이라는 모습으로 풀어 썼어요. 그래서 이름 앞에 <strong>‘{basic.tag}’</strong>이라는 표현을 붙였어요.</p>
    </div>
    <p className="mt-3 text-xs leading-relaxed text-muted">사주의 분류를 참고해 만든 캐릭터 이야기예요. 같은 날의 분류에 속하면 기본 그림은 같고, 태어난 연·월·시의 조합에 따라 아래 설명이 달라져요.</p>
    {full ? <>
      <h3 className="mt-5 text-sm font-bold">내 생년월일시를 사주 글자로 바꾸면</h3>
      <p className="mt-2 text-sm leading-relaxed">사주는 태어난 해·달·날·시간을 각각 두 글자로 나타내요. 네 묶음을 ‘사주’, 모두 합친 여덟 글자를 ‘팔자’라고 불러요.</p>
      <div className="mt-3 grid grid-cols-2 gap-2 text-center sm:grid-cols-4">
        {PILLAR_LABELS.map(([label, name], index) => <div key={name} className={'rounded-xl p-3 ' + (index === 2 ? 'bg-accent-soft ring-1 ring-accent/30' : 'bg-cream-dark/50')}>
          <p className="text-xs font-bold">{label}</p><p className="mt-1 text-[11px] text-muted">{name}</p>
          <p className="mt-2 font-bold">{full.pillars[index] ? pillarName(full.pillars[index]!) : '시간 모름'}</p>
          <p className="text-xs text-muted">{full.pillars[index] || '—'}</p>
          {index === 2 ? <p className="mt-2 text-[11px] font-bold text-accent">기본 캐릭터의 기준</p> : null}
        </div>)}
      </div>
      <p className="mt-3 text-xs leading-relaxed text-muted">위 한자는 생년월일시를 나타내는 사주 기호예요. ‘{pillarName(basic.dayPillar)}’처럼 읽는 두 글자 이름 자체가 성격을 뜻하는 말은 아니에요. 태어난 해와 달은 전통적인 계절 경계인 절기를 기준으로 계산해, 양력 달력의 연·월과 경계가 다를 수 있어요.</p>
      {full.warnings.map(warning => <p key={warning} className="mt-2 text-xs leading-relaxed text-muted">{warning}</p>)}
      <details className="mt-4 rounded-xl border border-ink/10 p-3">
        <summary className="cursor-pointer text-sm font-bold">계산 기준과 낯선 사주 용어 알아보기</summary>
        <dl className="mt-3 space-y-3 text-xs leading-relaxed">
          <div><dt className="font-bold">일간·일지·본기는 무엇인가요?</dt><dd className="mt-1 text-muted">태어난 날의 두 글자 중 앞 글자는 ‘일간’, 뒤 글자는 ‘일지’예요. 일간을 기준으로 다른 글자와의 관계를 살펴요. 일지에 배정된 여러 기운 중 대표 기운을 ‘본기’라고 불러요. 이 테스트는 일간과 그 본기의 관계로 이름 앞 표현을 골라요.</dd></div>
          <div><dt className="font-bold">{basic.principalRole}은 무슨 뜻인가요?</dt><dd className="mt-1 text-muted">사주에서는 기운 사이의 관계를 열 가지로 나눠 ‘십성’이라고 불러요. {basic.principalRole}은 그중 하나예요. 이 캐릭터에서는 ‘{role.trait}’으로 각색했어요. 단어만으로 실제 성격이나 직업을 정하는 것은 아니에요.</dd></div>
          <div><dt className="font-bold">밤늦게 태어나면 날짜는 어떻게 나누나요?</dt><dd className="mt-1 text-muted">한국 표준시를 사용해요. {full.dayBoundary === 'midnight' ? '현재 설정은 밤 12시부터 다음 날로 계산해요. 다만 밤 11시부터 12시 전까지는 태어난 날의 글자를 유지하면서, 시간의 글자는 다음 날의 자시로 계산해요.' : '현재 설정은 밤 11시부터 날짜와 시간의 글자를 모두 다음 날 기준으로 계산해요.'} ‘자시’는 밤 11시부터 새벽 1시까지를 가리키는 전통적인 시간 이름이에요. 태어난 장소의 경도에 따른 시간 보정은 적용하지 않아요.</dd></div>
          <div><dt className="font-bold">대운 방향: {full.flowDirection}</dt><dd className="mt-1 text-muted">‘대운’은 전통 명리에서 약 10년 단위의 흐름을 살필 때 쓰는 말이에요. 순행은 태어난 달의 간지에서 앞으로, 역행은 뒤로 순서를 짚는 방식이에요. 좋거나 나쁜 운이라는 뜻은 아니에요. 여기서는 입력한 성별과 태어난 해의 음양으로 방향만 표시하며, 시작 나이와 시기별 운세는 계산하지 않아요.</dd></div>
        </dl>
      </details>
    </> : <p className="mt-3 text-xs text-muted">공유 카드에는 출생정보와 사주 원국을 담지 않아요. 본인 정보로 계산하면 자세한 내용을 확인할 수 있어요.</p>}
  </>
}
