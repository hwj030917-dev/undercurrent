/* Undercurrent — content pack "Reading evidence in public life"
 * 6 reasoning traps (BR, CV, RM, SB, PV, DR) x 4 items = 24 bilingual (EN/KO) scenarios.
 * Every item has 4 answer options (one correct) and 3 warrants ("why") — one correct,
 * two that express the item's target misconception.  The 4th item of each trap is the
 * designated transfer item (fresh context, same trap) used after the counterexample lab.
 */
(function (root) {
  const attrs = {
    BR: {
      code: "BR", color: "#c98a1b",
      en: {
        name: "Base-rate neglect",
        short: "Rare things look common after a positive result",
        def: "Judging how likely a hypothesis is by how well the evidence seems to fit it, while ignoring how common it was to begin with. A 90%-accurate test on a 1-in-100 condition still produces mostly false alarms.",
        check: "Before trusting a positive result, ask: how common is the thing, and how many false alarms does the test produce?"
      },
      ko: {
        name: "기저율 무시",
        short: "양성 결과 하나면 드문 일도 흔해 보인다",
        def: "증거가 얼마나 그럴듯해 보이는지만 보고, 애초에 그 일이 얼마나 흔한지(기저율)를 무시하는 것. 100명 중 1명꼴 질환에 정확도 90% 검사를 해도 양성의 대부분은 오경보가 됩니다.",
        check: "양성 결과를 믿기 전에 물으세요. 이 일은 원래 얼마나 흔한가, 검사는 거짓 양성을 얼마나 내는가?"
      }
    },
    CV: {
      code: "CV", color: "#1c7f86",
      en: {
        name: "Confounding & correlation",
        short: "Two things move together; a third moves both",
        def: "Reading a correlation — or a change that followed an event — as the effect of the thing in focus, when a third factor or a simultaneous change explains both.",
        check: "Ask: what else could cause both X and Y, or what else changed at the same time?"
      },
      ko: {
        name: "교란·상관을 인과로",
        short: "둘이 함께 움직일 때 제3의 요인을 놓친다",
        def: "상관관계나 '사건 직후의 변화'를 관심 있는 것의 효과로 읽는 것. 제3의 요인이나 같은 시기에 함께 바뀐 다른 변화가 둘을 모두 설명할 수 있습니다.",
        check: "물으세요. X와 Y를 함께 움직인 제3의 요인은? 같은 시기에 함께 바뀐 것은?"
      }
    },
    RM: {
      code: "RM", color: "#6a5aa8",
      en: {
        name: "Regression to the mean",
        short: "An extreme year is partly luck, and luck drifts back",
        def: "Treating an extreme result as evidence that an intervention worked, forgetting that unusually bad or good measurements are partly luck and tend to drift back on their own.",
        check: "Was this group picked because it was extreme? If so, compare it with an equally extreme group that got no treatment."
      },
      ko: {
        name: "평균으로의 회귀",
        short: "극단적인 해는 운이 섞여 있어 다음 해에 되돌아온다",
        def: "극단적인 결과를 개입의 효과로 받아들이는 것. 유난히 나쁘거나 좋은 측정값에는 운이 섞여 있고, 다음에는 스스로 평균 쪽으로 돌아오기 마련입니다.",
        check: "이 집단을 '극단적'이어서 골랐나요? 그렇다면 아무 개입도 받지 않은 비슷하게 극단적인 집단과 비교해야 합니다."
      }
    },
    SB: {
      code: "SB", color: "#b0492f",
      en: {
        name: "Selection & survivorship bias",
        short: "You only see the cases that made it back",
        def: "Reasoning from the cases you can see — survivors, volunteers, people who replied — as if they represent everyone who started.",
        check: "Who is missing from this picture, and what would they show?"
      },
      ko: {
        name: "선택·생존 편향",
        short: "살아남아 보이는 것만 보고 결론을 낸다",
        def: "눈에 보이는 사례(살아남은 것, 자원한 사람, 응답한 사람)만 보고, 처음 출발한 모든 사람을 대표한다고 여기는 것.",
        check: "이 그림에서 빠진 사람은 누구인가요? 그들이 보여줄 결과는 무엇인가요?"
      }
    },
    PV: {
      code: "PV", color: "#2f6fb0",
      en: {
        name: "Significance misreading",
        short: "p is not the chance the claim is true",
        def: "Reading a p-value as the probability the hypothesis is true, or 'not significant' as proof of no effect — and ignoring multiple tests and sample size.",
        check: "Ask: how big is the effect, how many things were tested, and what would 'no effect' look like in data this noisy?"
      },
      ko: {
        name: "유의성·p값 오해",
        short: "p값은 주장이 맞을 확률이 아니다",
        def: "p값을 '가설이 맞을 확률'로 읽거나, '유의하지 않음'을 '효과 없음'의 증거로 읽는 것. 여러 번의 검정과 표본 크기를 무시하는 것도 같은 함정입니다.",
        check: "효과 크기는 얼마인가? 몇 가지를 검정했는가? 이만큼 시끄러운 자료에서 '효과 없음'은 어떻게 보이는가?"
      }
    },
    DR: {
      code: "DR", color: "#2c7a4b",
      en: {
        name: "Rate & denominator neglect",
        short: "Counts follow population; % and %p are not the same",
        def: "Comparing raw counts where rates matter, or reading a relative change ('25% more') as if it were the size you care about.",
        check: "What is the denominator? Is this a count or a rate — and percent or percentage points?"
      },
      ko: {
        name: "분모·비율 무시",
        short: "건수는 인구를 따라가고, %와 %p는 다르다",
        def: "비율을 봐야 할 곳에서 건수를 비교하거나, 상대적 변화('25% 늘었다')를 실제로 중요한 크기인 양 읽는 것.",
        check: "분모는 무엇인가요? 건수인가 비율인가 — %인가 %포인트인가?"
      }
    }
  };

  const items = [
    /* ------------------------------------------------------------------ BR */
    {
      id: "br1", attr: "BR", topic: { en: "Screening", ko: "선별검사" },
      en: {
        stem: "A city clinic screens 10,000 adults for a rare kidney condition. About 1 in 100 adults has it. The test catches 90% of people who have it, and wrongly flags 5% of people who don't. One man tests positive.",
        q: "What is the best estimate of the chance that he actually has the condition?",
        opts: ["About 90% — the test is 90% accurate", "About 15%", "About 50%", "About 1% — the condition is rare"],
        correct: 1,
        reasons: [
          "Of 10,000 people, about 90 true cases are flagged and about 495 healthy people are also flagged, so about 90 of the 585 positives are real.",
          "About 90 out of every 100 positives really have it, because the test catches 90% of cases.",
          "The condition is rare, so a positive result is more likely a mistake than a true case — close to 1%."
        ],
        rcorrect: 0,
        why: "About 15%. Of 10,000 adults, 100 have the condition and 90 of them are caught. The test also flags 5% of the 9,900 healthy adults — 495 people. So 90 of the 585 positives are real. A good test on a rare condition still produces mostly false alarms."
      },
      ko: {
        stem: "한 도시 보건소가 1만 명의 성인을 대상으로 드문 신장 질환 선별검사를 합니다. 이 질환은 100명 중 1명꼴입니다. 검사는 환자의 90%를 찾아내지만, 건강한 사람의 5%에게도 잘못 양성 판정을 내립니다. 한 남성이 양성 판정을 받았습니다.",
        q: "그가 실제로 이 질환을 가졌을 가능성은 얼마나 될까요?",
        opts: ["약 90% — 검사 정확도가 90%이므로", "약 15%", "약 50%", "약 1% — 질환이 드물므로"],
        correct: 1,
        reasons: [
          "1만 명 중 환자는 100명이고 그중 90명이 걸러집니다. 건강한 9,900명 중 5%인 495명도 양성이 나오니, 양성 585명 중 90명만 진짜입니다.",
          "양성 판정 100개 중 90개는 진짜 환자입니다. 검사가 환자의 90%를 잡아내기 때문입니다.",
          "질환이 드물어서 양성 결과는 진짜 병보다 오류일 가능성이 크므로 1%에 가깝습니다."
        ],
        rcorrect: 0,
        why: "약 15%입니다. 1만 명 중 환자는 100명, 이 중 90명이 양성입니다. 건강한 9,900명의 5%인 495명도 양성으로 잘못 분류됩니다. 따라서 양성 585명 중 진짜 환자는 90명, 약 15%입니다. 드문 질환에서는 정확한 검사도 양성의 대부분이 오경보가 됩니다."
      }
    },
    {
      id: "br2", attr: "BR", topic: { en: "Welfare-fraud tips", ko: "복지 부정수급 제보" },
      en: {
        stem: "A city's welfare office receives 500 anonymous tips a month. About 4% of tips uncover real fraud. A new screening checklist passes 80% of true fraud tips and 10% of false ones. One tip passes the checklist.",
        q: "What is the chance this tip is a true fraud report?",
        opts: ["About 80% — the checklist catches 80% of true reports", "About 25%", "About 4% — the same as any tip", "About 96%"],
        correct: 1,
        reasons: [
          "Of 100 tips, about 4 are real. The checklist passes about 3.2 of them and about 9.6 of the 96 false tips, so about 3.2 of the 12.8 passes are real.",
          "The checklist catches 80% of true reports, so a tip that passes it is about 80% likely to be real.",
          "Only 4% of tips are real to begin with, so a checklist cannot raise the chance much — it stays near 4%."
        ],
        rcorrect: 0,
        why: "About 25%. Of 100 tips, 4 are real and the checklist passes 3.2 of them; it also passes 10% of the 96 false tips (9.6). So 3.2 of the 12.8 passes are true reports. The checklist helps, but the low base rate caps how much one pass can prove."
      },
      ko: {
        stem: "한 지자체 복지과에 매달 익명 제보 500건이 들어옵니다. 제보 중 실제 부정수급을 밝혀내는 비율은 4%입니다. 새 점검표는 진짜 부정수급 제보의 80%를 통과시키고, 거짓 제보의 10%도 통과시킵니다. 한 제보가 점검표를 통과했습니다.",
        q: "이 제보가 진짜 부정수급 제보일 가능성은?",
        opts: ["약 80% — 점검표가 진짜 제보의 80%를 잡아내므로", "약 25%", "약 4% — 다른 제보와 다르지 않음", "약 96%"],
        correct: 1,
        reasons: [
          "제보 100건 중 진짜는 4건입니다. 점검표는 그중 3.2건을 통과시키고, 거짓 96건 중 9.6건도 통과시킵니다. 통과된 12.8건 중 3.2건이 진짜입니다.",
          "점검표가 진짜 제보의 80%를 잡아내니, 통과한 제보는 80%가 진짜입니다.",
          "원래 진짜 제보가 4%뿐이니 점검표를 거쳐도 확률은 4% 근처에서 크게 오르지 않습니다."
        ],
        rcorrect: 0,
        why: "약 25%입니다. 제보 100건 중 진짜 4건 → 그중 3.2건 통과. 거짓 96건의 10%인 9.6건도 통과합니다. 따라서 통과 12.8건 중 진짜는 3.2건, 25%입니다. 점검표는 도움이 되지만, 낮은 기저율 때문에 한 번의 통과만으로는 강하게 추론할 수 없습니다."
      }
    },
    {
      id: "br3", attr: "BR", topic: { en: "Hiring screener", ko: "채용 스크리너" },
      en: {
        stem: "One in 20 applicants to a firm's internship ends up rated a 'star'. A résumé screener flags 70% of future stars — but also flags 20% of applicants who are not stars. An applicant is flagged.",
        q: "What is the chance this applicant will be a star?",
        opts: ["About 70%", "About 16%", "About 50%", "About 5%"],
        correct: 1,
        reasons: [
          "Of 100 applicants, 5 are stars and 3.5 of them are flagged; 20% of the other 95 — 19 people — are flagged too. So 3.5 of 22.5 flagged applicants are stars.",
          "The screener finds 70% of stars, so a flagged applicant has about a 70% chance of being a star.",
          "The screener's false-alarm rate is only 20%, so a flag is more likely a hit than a miss."
        ],
        rcorrect: 0,
        why: "About 16%. In 100 applicants: 5 stars (3.5 flagged) and 95 non-stars (19 flagged). So 3.5 of 22.5 flagged applicants are stars. A screener that can only flag 1 in 20 people needs a very low false-alarm rate before a flag means much."
      },
      ko: {
        stem: "한 기업 인턴 지원자는 20명 중 1명만 '우수 인재'로 평가됩니다. 이력서 스크리너는 우수 인재의 70%를 표시하지만, 우수하지 않은 지원자의 20%도 표시합니다. 한 지원자가 표시되었습니다.",
        q: "이 지원자가 우수 인재일 가능성은?",
        opts: ["약 70%", "약 16%", "약 50%", "약 5%"],
        correct: 1,
        reasons: [
          "지원자 100명 중 우수 인재는 5명, 그중 3.5명이 표시됩니다. 나머지 95명의 20%인 19명도 표시됩니다. 따라서 표시된 22.5명 중 3.5명이 우수 인재입니다.",
          "스크리너가 우수 인재의 70%를 찾아내니, 표시된 지원자는 70%가 우수 인재입니다.",
          "오표시 비율이 20%뿐이니, 표시되면 놓칠 때보다 맞힐 때가 더 많습니다."
        ],
        rcorrect: 0,
        why: "약 16%입니다. 지원자 100명 중 우수 인재 5명(3.5명 표시), 비우수 95명(19명 표시). 표시된 22.5명 중 3.5명만 우수 인재입니다. 20명 중 1명꼴 희소한 유형을 찾는 도구는 오경보율이 아주 낮아야 표시 하나가 의미를 가집니다."
      }
    },
    {
      id: "br4", attr: "BR", transfer: true, topic: { en: "Face-matching at scale", ko: "대규모 얼굴 대조" },
      en: {
        stem: "A city police force is considering a facial-matching tool that compares a CCTV image with a gallery of 1 million faces. The vendor says it identifies the right person 99% of the time.",
        q: "Which missing number matters most for judging how often an innocent person would be flagged?",
        opts: [
          "How many faces are searched and how often the tool flags a face that is not a match",
          "How quickly the search runs",
          "How many CCTV cameras the city operates",
          "Whether other cities already use the tool"
        ],
        correct: 0,
        reasons: [
          "A 1% error rate applied to a million faces produces thousands of innocent matches per search — the false-flag rate against the gallery size decides that.",
          "99% accuracy means only 1 in 100 searches is wrong, so few innocent people would be affected.",
          "The error rate settles the question; how many faces are compared does not change the rate."
        ],
        rcorrect: 0,
        why: "The gallery size and the false-flag rate. Even a tiny false-match rate, multiplied by a million comparisons and by many searches, names innocent people again and again. '99% accurate' says nothing about that until you know how many comparisons each search makes."
      },
      ko: {
        stem: "한 경찰서가 CCTV 영상과 100만 명 얼굴 데이터베이스를 대조하는 얼굴 매칭 도구 도입을 검토합니다. 업체는 '99% 정확도로 같은 사람을 찾아낸다'고 말합니다.",
        q: "무고한 사람이 얼마나 자주 지목될지 판단하려면, 어떤 숫자를 가장 먼저 알아야 할까요?",
        opts: [
          "검색 대상 얼굴 수와, 일치하지 않는데도 표시되는 비율",
          "검색에 걸리는 시간",
          "도시가 운영하는 CCTV 대수",
          "다른 도시의 도입 여부"
        ],
        correct: 0,
        reasons: [
          "1%의 오류율도 100만 얼굴에 적용하면 검색 한 번에 수천 명의 무고한 사람이 걸립니다. 오표시 비율과 검색 대상 규모가 이를 결정합니다.",
          "99% 정확도라면 검색 100번 중 1번만 틀리므로 무고한 사람은 거의 영향을 받지 않습니다.",
          "오류율만 알면 충분합니다. 몇 개의 얼굴과 비교하는지는 오류율을 바꾸지 않습니다."
        ],
        rcorrect: 0,
        why: "검색 대상 규모와 오표시 비율입니다. 아주 작은 오표시율도 100만 번의 비교와 수많은 검색에 곱해지면 무고한 사람을 계속 지목합니다. '99% 정확도'만으로는 검색 한 번에 얼마나 많은 비교가 일어나는지 알 수 없습니다."
      }
    },

    /* ------------------------------------------------------------------ CV */
    {
      id: "cv1", attr: "CV", topic: { en: "Parks and health", ko: "공원과 건강" },
      en: {
        stem: "A study of 50 neighbourhoods finds that neighbourhoods with more park space have fewer residents reporting poor health. The report recommends building parks to improve health.",
        q: "What is the most reasonable conclusion?",
        opts: [
          "Building parks would reduce poor health — the link is strong.",
          "Wealthier neighbourhoods tend to have both more parks and healthier residents, so the link may reflect income rather than parks.",
          "Parks have nothing to do with health.",
          "Because the study is only a correlation, it says nothing at all about health."
        ],
        correct: 1,
        reasons: [
          "A third factor — household income — could cause both more parks and better health, so the correlation alone cannot show that parks do it.",
          "A link across 50 neighbourhoods is large and consistent enough to conclude that parks cause better health.",
          "The only alternative is that sick residents asked the city to build parks, so reverse causation is the whole explanation."
        ],
        rcorrect: 0,
        why: "A third factor explains the pattern just as well: wealthier areas can fund more parks and also have healthier residents (better housing, clinics, jobs). Building parks could still help, but this study does not show it."
      },
      ko: {
        stem: "50개 동네를 조사했더니 공원 면적이 넓은 동네일수록 '건강이 나쁘다'고 답한 주민이 적었습니다. 보고서는 건강을 위해 공원을 더 지으라고 권고합니다.",
        q: "가장 합리적인 결론은?",
        opts: [
          "공원을 지으면 건강이 좋아진다 — 연관성이 강하므로",
          "소득이 높은 동네에 공원도 많고 주민 건강도 좋은 것일 수 있어, 공원이 아니라 소득을 반영했을 수 있다",
          "공원은 건강과 아무 관련이 없다",
          "상관관계일 뿐이므로 건강에 대해 아무것도 말해주지 않는다"
        ],
        correct: 1,
        reasons: [
          "제3의 요인(가구 소득)이 공원과 건강을 동시에 설명할 수 있습니다. 소득이 높은 동네는 공원을 만들 여력도 있고 주택·의료·일자리도 좋아 건강합니다.",
          "50개 동네에서 나타난 연관성은 크고 일관되므로 공원이 건강을 좋게 한다고 결론 내려도 됩니다.",
          "걱정할 예는 역인과 하나뿐입니다. 아픈 주민들이 공원을 요구했다면 모든 것이 설명됩니다."
        ],
        rcorrect: 0,
        why: "제3의 요인(가구 소득)이 공원과 건강을 동시에 설명할 수 있습니다. 소득이 높은 동네는 공원을 더 만들 여력이 있고, 주택·의료·일자리도 좋아 건강합니다. 공원이 실제로 도움이 될 수는 있지만 이 연구만으로는 증명되지 않습니다."
      }
    },
    {
      id: "cv2", attr: "CV", topic: { en: "Ice cream and drowning", ko: "아이스크림과 익사" },
      en: {
        stem: "A city's health report notes that on days when ice-cream sales are high, more people drown in the river. A councillor proposes restricting ice-cream sales near the river.",
        q: "What is the best explanation?",
        opts: [
          "Ice cream makes swimmers cramp, so the restriction would save lives.",
          "Hot weather raises both ice-cream sales and swimming, so temperature explains both.",
          "The two are unrelated; drowning is random.",
          "The data prove that hot weather is harmless."
        ],
        correct: 1,
        reasons: [
          "Hot days cause both more ice-cream buying and more swimming — a shared cause makes the two move together without either causing the other.",
          "The two numbers rise and fall together across the year, which shows that ice-cream buying drives drowning.",
          "A correlation this clear across the year is hard to explain except by ice cream."
        ],
        rcorrect: 0,
        why: "Temperature is the hidden cause: hot days raise ice-cream sales and send more people into the water. Restricting ice cream would not change the weather or the drowning. ('Hot weather is harmless' is too strong too — the data say nothing about that.)"
      },
      ko: {
        stem: "한 도시의 건강 보고서는 아이스크림 판매가 많은 날이면 강에서 익사하는 사람이 늘어난다고 적었습니다. 한 시의원은 강가 아이스크림 판매를 규제하자고 제안합니다.",
        q: "가장 좋은 설명은?",
        opts: [
          "아이스크림이 수영하는 사람에게 쥐를 나게 하므로 규제하면 목숨을 살린다",
          "더운 날씨가 아이스크림 판매와 수영을 동시에 늘리므로, 기온이 둘을 모두 설명한다",
          "둘은 관계가 없다. 익사는 무작위로 일어난다",
          "이 자료는 더운 날씨가 무해함을 증명한다"
        ],
        correct: 1,
        reasons: [
          "더운 날은 아이스크림 소비와 수영을 함께 늘립니다. 공통 원인이 둘을 함께 움직이게 하므로 어느 쪽도 다른 쪽의 원인이 아닙니다.",
          "두 수치가 연중 함께 오르내리므로, 아이스크림 판매가 익사를 일으킨다고 볼 수 있습니다.",
          "연중 이렇게 뚜렷한 상관관계는 아이스크림 말고는 설명할 방법이 거의 없습니다."
        ],
        rcorrect: 0,
        why: "숨은 원인은 기온입니다. 더운 날이면 아이스크림 판매가 늘고 물에 들어가는 사람도 늘어납니다. 아이스크림을 규제해도 날씨나 익사는 달라지지 않습니다. ('더운 날씨가 무해하다'는 말도 자료가 말해주지 않는 과한 주장입니다.)"
      }
    },
    {
      id: "cv3", attr: "CV", topic: { en: "Subway and crashes", ko: "지하철 개통과 교통사고" },
      en: {
        stem: "After a city opened a new subway line, crashes at downtown intersections fell 18% the following year. The mayor credits the subway. In the same year, the city also lowered downtown speed limits.",
        q: "What does the 18% fall support?",
        opts: [
          "The subway caused the fall — the timing is clear.",
          "The fall cannot be credited to the subway alone, because the lower speed limits could also explain it.",
          "Neither measure can have caused the fall.",
          "It proves the speed limits caused the fall."
        ],
        correct: 1,
        reasons: [
          "Two things changed in the same year, so a before-and-after comparison cannot separate the subway from the speed limits.",
          "The crash drop came right after the subway opened, so the subway is the most likely cause.",
          "Speed limits were lowered at the same time, so the speed limits are certainly the cause."
        ],
        rcorrect: 0,
        why: "When two changes happen together, a before-and-after comparison hands both to whichever one you are hoping for. Separating them needs a comparison area where only one changed, or a way to split the change between them."
      },
      ko: {
        stem: "한 도시가 새 지하철 노선을 연 다음 해, 도심 교차로의 교통사고가 18% 줄었습니다. 시장은 지하철 덕분이라고 말합니다. 그런데 같은 해에 도시는 도심 제한속도도 낮췄습니다.",
        q: "18% 감소로 알 수 있는 것은?",
        opts: [
          "지하철이 사고를 줄였다 — 시점이 분명하므로",
          "지하철만의 공으로 돌릴 수 없다. 낮아진 제한속도도 설명이 될 수 있으므로",
          "어느 조치도 사고 감소의 원인이 될 수 없다",
          "제한속도가 사고를 줄였다는 것이 증명된다"
        ],
        correct: 1,
        reasons: [
          "같은 해에 두 가지가 함께 바뀌었으므로 전후 비교만으로는 지하철과 제한속도를 갈라낼 수 없습니다.",
          "지하철이 열린 직후 사고가 줄었으므로 지하철이 가장 유력한 원인입니다.",
          "같은 시기에 제한속도를 낮췄으므로 제한속도가 틀림없는 원인입니다."
        ],
        rcorrect: 0,
        why: "두 변화가 같은 시기에 일어나면 전후 비교는 둘을 모두 '내가 주장하고 싶은 쪽' 몫으로 돌리게 됩니다. 갈라내려면 하나만 바뀐 비교 지역이 필요하거나, 두 변화의 몫을 나눌 방법이 있어야 합니다."
      }
    },
    {
      id: "cv4", attr: "CV", transfer: true, topic: { en: "Breakfast and test scores", ko: "아침식사와 시험 점수" },
      en: {
        stem: "A school district finds that students who eat school breakfast score higher on tests. It plans to expand breakfast to raise scores.",
        q: "What is the most reasonable reservation?",
        opts: [
          "Breakfast causes higher scores.",
          "Students who choose breakfast may already differ in other ways — steadier morning routines, stable housing — that also raise scores.",
          "The finding is useless because it is a correlation.",
          "Free breakfast would raise every student's score."
        ],
        correct: 1,
        reasons: [
          "The choice to eat breakfast is linked to family routine, sleep, housing and income, and those differences can explain the score gap on their own.",
          "A consistent gap between breakfast eaters and non-eaters is strong enough to show that breakfast raises scores.",
          "The only problem is that the district has not yet tried giving breakfast to everyone."
        ],
        rcorrect: 0,
        why: "Self-selection: students who eat breakfast are already different in ways that affect learning. Expanding breakfast might help — but only a trial that compares students given breakfast with similar students who are not can show it."
      },
      ko: {
        stem: "한 교육청은 아침을 먹는 학생들의 시험 점수가 더 높다는 것을 발견하고, 급식을 늘려 성적을 올리겠다고 합니다.",
        q: "가장 합리적인 유의점은?",
        opts: [
          "아침식사가 점수를 높인다",
          "아침을 챙겨 먹는 학생은 이미 다른 점(규칙적인 아침, 안정된 주거)에서 달라 점수 차이를 설명할 수 있다",
          "상관관계일 뿐이므로 이 발견은 쓸모없다",
          "무료 아침식사는 모든 학생의 점수를 올려줄 것이다"
        ],
        correct: 1,
        reasons: [
          "아침을 먹는 선택은 가정의 생활 리듬, 수면, 주거, 소득과 연결되어 있고, 그 차이만으로도 점수 격차를 설명할 수 있습니다.",
          "먹는 학생과 안 먹는 학생의 일관된 차이는 아침식사가 점수를 올린다는 증거로 충분합니다.",
          "유일한 문제는 아직 모든 학생에게 거의 주지 않았다는 점입니다."
        ],
        rcorrect: 0,
        why: "자기선택입니다. 아침을 먹는 학생은 학습에 영향을 주는 다른 면에서 이미 다릅니다. 급식을 늘리면 도움이 될 수 있지만, 아침을 준 학생과 비슷한데 주지 않은 학생을 비교하는 시험만이 이를 보여줄 수 있습니다."
      }
    },

    /* ------------------------------------------------------------------ RM */
    {
      id: "rm1", attr: "RM", topic: { en: "Lowest-scoring schools", ko: "최하위 학교" },
      en: {
        stem: "A district takes the 10 schools with the lowest test scores in 2025 and gives them a new reading program. In 2026 their average rises by 6 points, to just below the district average. The district reports the program worked.",
        q: "What is the most reasonable response?",
        opts: [
          "The program worked — the scores rose.",
          "Some or all of the rise is expected even without a program: scores in 2025 were partly bad luck, and the lowest scores tend to drift back toward the average.",
          "The program failed because the schools are still below average.",
          "Test scores rise every year in every school."
        ],
        correct: 1,
        reasons: [
          "Choosing the 10 lowest scores selects both low ability and bad luck; next year the luck part moves back on its own, so a rise is expected without any program.",
          "The scores rose right after the program began, so the program is the best explanation.",
          "Because these schools started at the very bottom, any improvement must come from the program."
        ],
        rcorrect: 0,
        why: "Regression to the mean. Any ranking includes luck; the schools at the very bottom had a bad draw, and next year's draw is usually more ordinary. A fair test compares the 10 schools with similar schools just above the cutoff that did not get the program."
      },
      ko: {
        stem: "한 교육청이 2025년 성적이 가장 낮은 학교 10곳을 골라 새 독서 프로그램을 시행했습니다. 2026년 이 학교들의 평균이 6점 올라 교육청 평균에 가깝게 됐고, 교육청은 프로그램이 효과를 냈다고 발표했습니다.",
        q: "가장 합리적인 반응은?",
        opts: [
          "성적이 올랐으니 프로그램이 효과를 냈다",
          "프로그램 없이도 오를 수 있었던 부분이 있다. 2025년 성적에는 운도 섞여 있었고, 최하위 점수는 평균 쪽으로 돌아오는 경향이 있다",
          "여전히 평균 이하이므로 프로그램은 실패했다",
          "모든 학교의 성적은 해마다 오른다"
        ],
        correct: 1,
        reasons: [
          "최하위 10곳을 고르면 실력이 낮은 학교와 운이 나빴던 학교가 함께 뽑힙니다. 다음 해에는 운이 제자리를 찾으므로 프로그램 없이도 성적이 오를 수 있습니다.",
          "프로그램을 시작한 직후 성적이 올랐으므로 프로그램이 가장 좋은 설명입니다.",
          "이 학교들은 가장 아래에서 출발했으므로 어떤 상승이든 프로그램 덕분입니다."
        ],
        rcorrect: 0,
        why: "평균으로의 회귀입니다. 어떤 순위에도 운은 섞여 있습니다. 바닥권 학교들은 운이 나빴던 학교이고, 다음 해에는 운이 평범한 쪽으로 돌아옵니다. 공정한 검증은 자격선 바로 위에 있어 프로그램을 받지 않은 비슷한 학교와 비교하는 것입니다."
      }
    },
    {
      id: "rm2", attr: "RM", topic: { en: "CCTV at the worst junctions", ko: "사고 다발 교차로 CCTV" },
      en: {
        stem: "A city finds the 15 intersections with the most crashes in 2025 and installs cameras there. In 2026 crashes at those 15 fall 22%. The police chief calls the cameras a success.",
        q: "What is the most reasonable response?",
        opts: [
          "The cameras worked.",
          "Part of the drop would likely happen anyway: the 15 intersections were selected for an unusually bad year, and a bad year is usually followed by a more ordinary one.",
          "The cameras made crashes fall at every other intersection too.",
          "The crash data must be wrong."
        ],
        correct: 1,
        reasons: [
          "Picking the 15 worst intersections selects both dangerous junctions and unlucky ones; in the next year the unlucky part returns to normal without any camera.",
          "Crash counts fell right after the cameras were installed, so the cameras are the best explanation.",
          "Because these intersections were the most dangerous, any fall in crashes must come from the cameras."
        ],
        rcorrect: 0,
        why: "The 15 junctions were chosen because their 2025 count was extreme — partly because of an unlucky year. Compare them with the next 15 junctions (just below the cutoff) — no cameras — to see what would have happened anyway."
      },
      ko: {
        stem: "한 도시가 2025년 사고가 가장 많았던 교차로 15곳에 CCTV를 설치했습니다. 2026년 그 15곳의 사고가 22% 줄었고, 경찰서장은 CCTV가 성공했다고 발표합니다.",
        q: "가장 합리적인 반응은?",
        opts: [
          "CCTV가 효과를 냈다",
          "CCTV 없이도 줄었을 부분이 있다. 사고가 유난히 많았던 해를 기준으로 15곳을 골랐고, 나쁜 해 다음에는 보통 평범한 해가 온다",
          "CCTV가 다른 교차로의 사고까지 줄였다",
          "사고 자료가 틀렸음이 틀림없다"
        ],
        correct: 1,
        reasons: [
          "최악의 교차로 15곳을 고르면 위험한 곳과 운이 나빴던 곳이 함께 뽑힙니다. 다음 해에는 운이 나쁜 몫이 CCTV 없이도 제자리로 돌아옵니다.",
          "CCTV를 설치한 직후 사고가 줄었으므로 CCTV가 가장 좋은 설명입니다.",
          "가장 위험했던 교차로이므로 줄어든 사고는 모두 CCTV 덕분입니다."
        ],
        rcorrect: 0,
        why: "15곳은 2025년 사고 건수가 극단적이어서 선택되었고, 거기에는 운이 나쁜 해가 섞여 있습니다. 자격선 바로 아래의 다음 15곳(CCTV 없음)과 비교해야 원래 줄었을 몫을 알 수 있습니다."
      }
    },
    {
      id: "rm3", attr: "RM", topic: { en: "Bottom-10% performance plan", ko: "하위 10% 성과개선 계획" },
      en: {
        stem: "A firm rates employees on an annual assessment and puts the bottom 10% on a 'performance improvement plan'. Next year almost all of them are rated higher, and the plan is declared a success.",
        q: "What is the most reasonable response?",
        opts: [
          "The plan worked.",
          "The bottom 10% were partly selected for an unusually bad year; luck alone tends to lift them next year.",
          "The assessment is unrelated from one year to the next.",
          "The plan cannot have helped because nobody improved."
        ],
        correct: 1,
        reasons: [
          "Being rated in the bottom 10% selects both weak performance and a bad year; with no plan at all, the bad luck fades and ratings rise on average.",
          "Ratings rose after the plan began, so the plan is the best explanation.",
          "Because they were the bottom 10%, any improvement must come from the plan."
        ],
        rcorrect: 0,
        why: "Any annual rating has noise. The people in the bottom 10% are partly there because of an unlucky year; next year's noise is likely to be more average. A control group of near-bottom raters who got no plan would show the same lift."
      },
      ko: {
        stem: "한 기업이 연례 평가에서 하위 10% 직원에게 '성과개선계획'을 시행했습니다. 이듬해 그들 거의 모두가 더 높은 평가를 받았고, 회사는 계획이 성공했다고 발표했습니다.",
        q: "가장 합리적인 반응은?",
        opts: [
          "계획이 효과를 냈다",
          "하위 10%에는 실력뿐 아니라 유난히 나빴던 한 해가 섞여 있다. 운만으로도 이듬해 평가는 올라간다",
          "연례 평가는 해마다 전혀 관계가 없다",
          "아무도 오르지 않았으므로 계획은 도움이 될 수 없다"
        ],
        correct: 1,
        reasons: [
          "하위 10%로 뽑히면 실력이 낮은 사람과 운이 나빴던 사람이 함께 뽑힙니다. 계획이 없어도 나쁜 운이 걷히며 평가는 평균적으로 올라갑니다.",
          "계획을 시작한 뒤 평가가 올랐으므로 계획이 가장 좋은 설명입니다.",
          "하위 10%였으므로 어떤 상승이든 계획 덕분입니다."
        ],
        rcorrect: 0,
        why: "어떤 연례 평가에도 잡음이 섞입니다. 하위 10%에는 운이 나빴던 사람이 함께 있습니다. 이듬해 잡음은 평범해지기 마련이고, 계획을 받지 않은 비슷한 하위권 집단도 같은 정도로 오릅니다."
      }
    },
    {
      id: "rm4", attr: "RM", transfer: true, topic: { en: "Turnaround grants", ko: "저성과 학교 지원금 평가" },
      en: {
        stem: "A state offers 'turnaround' grants to the 20 districts with the lowest graduation rates. An analyst wants to know whether the grants work. Which comparison best protects the evaluation from regression to the mean?",
        q: "Choose the best comparison.",
        opts: [
          "Compare the 20 districts before and after the grant.",
          "Compare the 20 grant districts with similar low-rate districts just above the eligibility cutoff that did not receive the grant.",
          "Compare the 20 districts with the state average.",
          "Ask the 20 districts whether the grant helped."
        ],
        correct: 1,
        reasons: [
          "Districts just above the cutoff are similar and would also drift upward, so they show what would have happened without the grant — a regression-discontinuity comparison.",
          "Before and after is enough, since every district experiences the same year-to-year trends.",
          "Comparing with the state average controls for everything that could change."
        ],
        rcorrect: 0,
        why: "Districts selected at the bottom will on average improve anyway. Districts just above the cutoff share the same conditions but are not selected, so they supply the counterfactual."
      },
      ko: {
        stem: "한 주(州)가 졸업률이 가장 낮은 20개 학군에 '회생 지원금'을 줍니다. 분석가는 지원금이 효과가 있는지 알고 싶습니다. 평균으로의 회귀에서 평가를 가장 잘 지켜 줄 비교는 무엇일까요?",
        q: "가장 좋은 비교를 고르세요.",
        opts: [
          "지원금을 받은 20개 학군의 지급 전후를 비교한다",
          "지원금을 받은 20개 학군을, 자격 기준선 바로 위에 있어 지원금을 받지 못한 비슷한 저성과 학군과 비교한다",
          "20개 학군을 주 전체 평균과 비교한다",
          "20개 학군에 지원금이 도움이 됐는지 물어본다"
        ],
        correct: 1,
        reasons: [
          "기준선 바로 위의 학군은 비슷한 처지이고 마찬가지로 위로 올라가므로, 지원금이 없었다면 어땠을지를 보여줍니다(회귀불연속 비교).",
          "해마다 모든 학군이 같은 추세를 겪으니 전후 비교만으로 충분합니다.",
          "주 전체 평균과 비교하면 달라질 수 있는 모든 것이 통제됩니다."
        ],
        rcorrect: 0,
        why: "바닥에서 선택된 학군은 지원금이 없어도 평균적으로 오릅니다. 기준선 바로 위 학군은 처지가 비슷하지만 선택되지 않았으므로 '지원금이 없었다면'의 비교 대상이 됩니다."
      }
    },

    /* ------------------------------------------------------------------ SB */
    {
      id: "sb1", attr: "SB", topic: { en: "College dropouts who made it", ko: "성공한 중퇴자" },
      en: {
        stem: "An article says: 'Nine of the world's ten richest founders never finished college. College is a waste of time.'",
        q: "What is the main problem with the argument?",
        opts: [
          "None — the sample is the richest ten.",
          "It looks only at the winners. To know whether dropping out helps, you also need to know what happened to the dropouts who did not become rich.",
          "Rich people lie about their education.",
          "Ten people is a small sample of billionaires."
        ],
        correct: 1,
        reasons: [
          "The comparison group is missing: if millions dropped out, nine winners out of ten is close to what chance would produce.",
          "A bigger sample of billionaires would fix the problem.",
          "The flaw is that the people in it are rich, not average."
        ],
        rcorrect: 0,
        why: "You only see the survivors. Every dropout who did not become a founder is invisible here; the right baseline is all students who dropped out — a group far larger than the ten richest founders."
      },
      ko: {
        stem: "한 기사가 이렇게 말합니다. '세계 최고 부호 창업자 10명 중 9명은 대학을 중퇴했다. 대학은 시간 낭비다.'",
        q: "이 주장의 주된 문제는?",
        opts: [
          "없다 — 최고 부호 10명이라는 표본이므로",
          "성공한 사람만 본 것이다. 중퇴가 도움이 되는지 알려면, 부자가 되지 못한 중퇴자들이 어떻게 됐는지도 알아야 한다",
          "부자들은 학력을 속인다",
          "10명은 억만장자 표본으로 너무 작다"
        ],
        correct: 1,
        reasons: [
          "비교 집단이 빠져 있습니다. 수백만 명이 중퇴했다면, 10명 중 9명이 성공한 것은 우연이 만들어낼 법한 결과입니다.",
          "억만장자를 더 많이 조사하면 이 문제가 해결됩니다.",
          "문제는 이들이 평범한 사람이 아니라 부자라는 점입니다."
        ],
        rcorrect: 0,
        why: "살아남은 사람만 보입니다. 창업자로 성공하지 못한 중퇴자는 이 기사에 보이지 않습니다. 기준은 '대학을 중퇴한 모든 사람'이어야 하는데, 그 집단은 최고 부호 10명보다 훨씬 큽니다."
      }
    },
    {
      id: "sb2", attr: "SB", topic: { en: "Graduate survey", ko: "졸업생 설문" },
      en: {
        stem: "A coding boot camp advertises: '82% of graduates who answered our survey got a tech job within 6 months.' It emailed every graduate; 31% replied.",
        q: "What is the most reasonable reading?",
        opts: [
          "82% of graduates get tech jobs.",
          "The people who replied may be the ones who succeeded; the 69% who did not reply could change the picture a lot.",
          "A 31% response rate makes any survey invalid.",
          "The camp should have surveyed only graduates with jobs."
        ],
        correct: 1,
        reasons: [
          "People who landed jobs have the most reason to answer, so the 82% describes responders, not graduates — the missing 69% is the evidence that matters.",
          "With 31% replying, the sample is representative enough to trust the 82%.",
          "The problem is only the number of questions in the survey."
        ],
        rcorrect: 0,
        why: "Self-selection into the survey. If 1,000 graduated, 310 replied and 254 of them (82%) had jobs — but if none of the 690 who stayed silent had a job, the true rate would be about 25%."
      },
      ko: {
        stem: "한 코딩 부트캠프가 광고합니다. '설문에 응답한 졸업생의 82%가 6개월 안에 기술 직업을 얻었습니다.' 캠프는 모든 졸업생에게 메일을 보냈고, 31%가 응답했습니다.",
        q: "가장 합리적인 해석은?",
        opts: [
          "졸업생의 82%가 기술 직업을 얻는다",
          "응답한 사람은 성공한 사람일 수 있다. 응답하지 않은 69%가 결과를 크게 바꿀 수 있다",
          "응답률 31%면 어떤 설문도 믿을 수 없다",
          "취업한 졸업생에게만 물어봤어야 한다"
        ],
        correct: 1,
        reasons: [
          "취업한 사람이 응답할 이유가 가장 큽니다. 82%는 졸업생이 아니라 응답자를 설명하는 숫자이고, 빠진 69%가 결정적입니다.",
          "31%가 응답했으니 표본은 82%를 믿을 만큼 대표적입니다.",
          "문제는 설문 문항 수가 적다는 점뿐입니다."
        ],
        rcorrect: 0,
        why: "설문에 스스로 선택되는 편향입니다. 졸업생 1,000명 중 310명이 응답해 254명(82%)이 취업했더라도, 응답하지 않은 690명이 모두 미취업이라면 실제 비율은 약 25%가 됩니다."
      }
    },
    {
      id: "sb3", attr: "SB", topic: { en: "Wald and the returning planes", ko: "월드와 살아 돌아온 전투기" },
      en: {
        stem: "In the Second World War, engineers examined aircraft that returned from missions. The aircraft had many bullet holes on the wings and fuselage, and few on the engines. Abraham Wald advised reinforcing the engines, not the wings.",
        q: "Why?",
        opts: [
          "Engines are more important for a plane to fly.",
          "Aircraft hit in the engines were the ones that did not come back, so the surviving planes' hole pattern hides the most dangerous spots.",
          "Pilots reported engine hits more often.",
          "The engines had fewer holes because they are smaller."
        ],
        correct: 1,
        reasons: [
          "The sample is only the survivors; the planes that took engine hits were lost, so the holes you see mark the spots where a hit is survivable.",
          "The wings had the most holes, so that is where the damage is worst.",
          "Wald assumed that the surviving planes are a fair sample of all planes."
        ],
        rcorrect: 0,
        why: "Survivorship bias. Armour belongs where returning planes have no holes: the planes hit there did not make it back to be counted."
      },
      ko: {
        stem: "제2차 세계대전 때 엔지니어들은 임무를 마치고 돌아온 항공기를 점검했습니다. 날개와 동체에는 탄흔이 많았지만 엔진에는 적었습니다. 에이브러햄 월드는 날개가 아니라 엔진을 보강하라고 조언했습니다.",
        q: "왜였을까요?",
        opts: [
          "엔진이 비행에 더 중요하기 때문이다",
          "엔진에 맞은 항공기는 돌아오지 못했다. 살아 돌아온 항공기의 탄흔 분포는 가장 위험한 부위를 숨기고 있다",
          "조종사들이 엔진 피격을 더 자주 신고했기 때문이다",
          "엔진이 더 작아서 탄흔이 적었기 때문이다"
        ],
        correct: 1,
        reasons: [
          "표본은 살아 돌아온 항공기뿐입니다. 엔진에 맞은 항공기는 잃어버렸으므로, 보이는 탄흔은 맞아도 살아남는 자리입니다.",
          "날개에 탄흔이 가장 많으니 그곳이 가장 위험한 곳입니다.",
          "월드는 살아 돌아온 항공기가 전체의 공정한 표본이라고 가정했습니다."
        ],
        rcorrect: 0,
        why: "생존 편향입니다. 장갑은 돌아온 항공기에 탄흔이 없는 곳에 붙여야 합니다. 그곳에 맞은 항공기는 세어질 수 없을 만큼 돌아오지 못했기 때문입니다."
      }
    },
    {
      id: "sb4", attr: "SB", transfer: true, topic: { en: "Who kept attending", ko: "끝까지 나온 사람" },
      en: {
        stem: "A clinic invites residents to a free 12-week fitness programme. Of 200 people who signed up, the 140 who attended at least 10 sessions lost 4 kg on average, while the 60 who attended fewer gained 0.5 kg. The clinic reports that attendance causes weight loss.",
        q: "What is the most reasonable reservation?",
        opts: [
          "None — the comparison is clear.",
          "People who managed to attend regularly may already have been more motivated or healthier, so the difference may reflect who stayed rather than what the sessions did.",
          "4 kg is too small to matter.",
          "The clinic should have weighed people after every session."
        ],
        correct: 1,
        reasons: [
          "The groups chose themselves: the same motivation and health that made regular attendance possible could also explain the weight loss.",
          "The comparison is fair because everyone signed up for the same programme.",
          "People who attended less were simply not trying, so the programme caused the difference."
        ],
        rcorrect: 0,
        why: "Selection by the participants themselves. Regular attendees differ from the rest before the programme starts; comparing them shows who kept going, not what the sessions did."
      },
      ko: {
        stem: "한 보건소가 주민을 무료 12주 운동 프로그램에 초대했습니다. 신청한 200명 중 10회 이상 나온 140명은 평균 4kg을 감량했고, 덜 나온 60명은 평균 0.5kg 늘었습니다. 보건소는 '참석이 체중 감량을 일으킨다'고 발표했습니다.",
        q: "가장 합리적인 유의점은?",
        opts: [
          "없다 — 비교가 분명하다",
          "꾸준히 나온 사람은 원래 의지가 강하거나 건강했을 수 있다. 차이는 수업의 효과가 아니라 남은 사람이 누구였는지를 반영할 수 있다",
          "4kg은 중요하지 않을 만큼 작다",
          "매 회차마다 체중을 재야 했다"
        ],
        correct: 1,
        reasons: [
          "집단을 스스로 선택했습니다. 꾸준히 참석할 수 있었던 의지와 건강 그 자체가 체중 감량을 설명할 수 있습니다.",
          "모두 같은 프로그램에 신청했으므로 이 비교는 공정합니다.",
          "덜 나온 사람들은 노력하지 않았을 뿐이므로 차이는 프로그램 때문입니다."
        ],
        rcorrect: 0,
        why: "참가자 스스로에 의한 선택입니다. 꾸준히 나온 사람은 프로그램이 시작되기 전부터 달랐습니다. 이들을 비교하면 수업이 무엇을 했는지가 아니라 누가 계속 나왔는지를 보게 됩니다."
      }
    },

    /* ------------------------------------------------------------------ PV */
    {
      id: "pv1", attr: "PV", topic: { en: "What p = 0.03 means", ko: "p = 0.03의 뜻" },
      en: {
        stem: "A tutoring programme is tested against a control group. The difference in scores is reported as 'statistically significant, p = 0.03'.",
        q: "Which statement is the most accurate reading?",
        opts: [
          "There is a 3% chance the programme has no effect.",
          "If there were truly no effect, a difference this large or larger would appear about 3% of the time by chance. It is evidence against no effect — not the probability that no effect is true.",
          "There is a 97% chance the programme works.",
          "The programme raises scores by about 3%."
        ],
        correct: 1,
        reasons: [
          "A p-value describes how surprising the data would be if there were no effect; it is not the probability that the hypothesis is true or false.",
          "A p-value of 0.03 means there is a 3% chance the programme does nothing.",
          "A p-value of 0.03 means a 97% chance the programme works."
        ],
        rcorrect: 0,
        why: "p = 0.03 is P(data this extreme | no effect). It says data like these would be uncommon if there were no effect; it does not become P(no effect | data) ≈ 3% without a prior — and a p-value is never the size of the effect."
      },
      ko: {
        stem: "한 과외 프로그램을 통제집단과 비교했습니다. 점수 차이는 '통계적으로 유의미, p = 0.03'으로 보고됐습니다.",
        q: "가장 정확한 해석은?",
        opts: [
          "프로그램이 효과가 없을 확률은 3%다",
          "정말로 효과가 없다면, 이만큼 크거나 더 큰 차이가 우연히 나타날 확률이 약 3%다. '효과 없음'에 반대하는 증거이지, '효과 없음'이 참일 확률이 아니다",
          "프로그램이 효과가 있을 확률은 97%다",
          "프로그램은 점수를 약 3% 올린다"
        ],
        correct: 1,
        reasons: [
          "p값은 '효과가 없다면 이 자료가 얼마나 놀라운지'를 말합니다. 가설이 참일 확률이나 거짓일 확률이 아닙니다.",
          "p = 0.03이라면 프로그램이 아무 일도 하지 않을 확률이 3%입니다.",
          "p = 0.03이라면 프로그램이 효과가 있을 확률이 97%입니다."
        ],
        rcorrect: 0,
        why: "p = 0.03은 P(이만큼 극단적인 자료 | 효과 없음)입니다. 효과가 없다면 이런 자료가 드물다는 뜻이고, 사전확률 없이 P(효과 없음 | 자료) ≈ 3%가 되는 것은 아닙니다. p값은 결코 효과의 크기가 아닙니다."
      }
    },
    {
      id: "pv2", attr: "PV", topic: { en: "Not significant ≠ no effect", ko: "유의하지 않음 ≠ 효과 없음" },
      en: {
        stem: "A city tests a new pothole-repair method on 12 streets and compares them with 12 similar streets. Potholes return somewhat more slowly, but the difference is not statistically significant (p = 0.42). The council concludes the method 'makes no difference'.",
        q: "What is the most accurate conclusion?",
        opts: [
          "The method makes no difference.",
          "With 12 streets per group the test may simply lack the power to detect a real, modest improvement; 'not significant' is not proof of no effect.",
          "The method is probably harmful.",
          "p = 0.42 means there is a 42% chance the method works."
        ],
        correct: 1,
        reasons: [
          "Small samples make estimates noisy, so a true modest effect often fails to reach significance; the study could only have detected a large effect.",
          "Not reaching significance proves the effect is zero.",
          "With p = 0.42 the odds that the method works are 42%."
        ],
        rcorrect: 0,
        why: "Absence of evidence is not evidence of absence. With 12 streets per group the study had little power; a modest slowdown in pothole return is exactly what a real small benefit would look like."
      },
      ko: {
        stem: "한 도시가 새 포트홀 보수 공법을 도로 12곳에 적용해 비슷한 12곳과 비교했습니다. 포트홀이 다시 생기는 속도가 다소 느려졌지만 통계적으로 유의하지 않았습니다(p = 0.42). 시의회는 '차이가 없다'고 결론 냈습니다.",
        q: "가장 정확한 결론은?",
        opts: [
          "이 공법은 차이를 만들지 않는다",
          "집단당 12곳으로는 실제의 완만한 개선을 탐지할 검정력이 부족할 수 있다. '유의하지 않음'은 '효과 없음'의 증거가 아니다",
          "이 공법은 아마 해로울 것이다",
          "p = 0.42는 공법이 효과가 있을 확률이 42%라는 뜻이다"
        ],
        correct: 1,
        reasons: [
          "표본이 작으면 추정이 시끄러워 실제의 완만한 효과도 유의성에 이르기 어렵습니다. 이 연구는 큰 효과만 탐지할 수 있었습니다.",
          "유의성에 이르지 못했으므로 효과는 0이라고 증명됩니다.",
          "p = 0.42이므로 공법이 효과가 있을 확률은 42%입니다."
        ],
        rcorrect: 0,
        why: "증거가 없음은 없음의 증거가 아닙니다. 집단당 12곳으로는 검정력이 낮았고, 완만한 개선이 실제로 있다면 포트홀 재발이 다소 느려지는 모습은 바로 그런 효과의 모습입니다."
      }
    },
    {
      id: "pv3", attr: "PV", topic: { en: "Twenty outcomes, one hit", ko: "20개 지표 중 하나" },
      en: {
        stem: "A health agency runs a campaign and then tests whether it changed 20 different measures: smoking, fruit intake, sleep, stress, and so on. One of the 20 — sleep quality — improves with p = 0.04. The agency announces: 'The campaign improved sleep.'",
        q: "What is the most reasonable reading?",
        opts: [
          "The campaign improved sleep.",
          "Testing 20 outcomes almost guarantees a 'significant' result by chance: with no correction and no pre-registered outcome, this finding is weak.",
          "p = 0.04 is below 0.05, so the sleep result is real.",
          "The other 19 results must all be false."
        ],
        correct: 1,
        reasons: [
          "If nothing worked, each of 20 independent tests still has a 5% chance of 'significance'; the probability that at least one looks significant is about 1 − 0.95²⁰ ≈ 64%.",
          "Only the sleep measure reached 0.05, so the sleep finding is the real one.",
          "Twenty tests make every result more trustworthy because the agency checked so much."
        ],
        rcorrect: 0,
        why: "1 − 0.95²⁰ ≈ 64%: even a useless campaign can produce one 'significant' result out of 20. Without a pre-registered main outcome or a correction, a single p = 0.04 among 20 is not strong evidence."
      },
      ko: {
        stem: "한 보건기관이 캠페인을 한 뒤 흡연, 과일 섭취, 수면, 스트레스 등 20개 지표가 달라졌는지 검정했습니다. 20개 중 하나인 '수면의 질'이 p = 0.04로 개선됐고, 기관은 '캠페인이 수면을 개선했다'고 발표했습니다.",
        q: "가장 합리적인 해석은?",
        opts: [
          "캠페인이 수면을 개선했다",
          "20개를 검정하면 우연만으로도 '유의미한' 결과가 거의 하나는 나온다. 보정도, 사전에 정한 주지표도 없다면 이 발견은 약하다",
          "p = 0.04는 0.05보다 작으므로 수면 결과는 진짜다",
          "나머지 19개 결과는 모두 거짓임이 틀림없다"
        ],
        correct: 1,
        reasons: [
          "아무 효과가 없어도 20개의 독립 검정 각각은 5% 확률로 '유의'해질 수 있습니다. 적어도 하나가 유의해 보일 확률은 약 1 − 0.95²⁰ ≈ 64%입니다.",
          "수면 지표만 0.05를 넘었으니 수면 결과가 진짜입니다.",
          "20개나 검정했으니 기관이 꼼꼼히 확인한 셈이라 모든 결과가 더 믿을 만합니다."
        ],
        rcorrect: 0,
        why: "1 − 0.95²⁰ ≈ 64%입니다. 아무 소용 없는 캠페인도 20개 중 하나는 '유의'하게 만들 수 있습니다. 사전에 정한 주지표나 보정이 없다면, 20개 중 하나의 p = 0.04는 강한 증거가 아닙니다."
      }
    },
    {
      id: "pv4", attr: "PV", transfer: true, topic: { en: "Significant but tiny", ko: "유의하지만 아주 작은 차이" },
      en: {
        stem: "A national survey of 80,000 students finds that students who use a free study app score 0.4 points higher out of 100 (p < 0.001). The ministry plans a national rollout.",
        q: "What should you keep in mind?",
        opts: [
          "The very small p-value shows the effect is large.",
          "With 80,000 students even a tiny difference becomes statistically significant; the 0.4-point gain may be too small to matter — significance is not size.",
          "p < 0.001 proves the app caused the gain.",
          "Statistical significance is irrelevant."
        ],
        correct: 1,
        reasons: [
          "Statistical significance mostly says the difference is unlikely to be zero; the size of the effect — 0.4 points — is what tells you whether it matters.",
          "Because p < 0.001, the effect must be large enough to be important.",
          "The p-value alone proves the app caused the gain."
        ],
        rcorrect: 0,
        why: "With a large sample, even a trivial difference becomes 'significant'. Read the effect size next to the p-value: 0.4 points on a 100-point test is a very small gain — and the survey cannot show the app caused it."
      },
      ko: {
        stem: "8만 명을 조사한 전국 설문에서 무료 학습 앱을 쓰는 학생들의 점수가 100점 만점에 0.4점 더 높았습니다(p < 0.001). 교육부는 전국 확대를 계획합니다.",
        q: "무엇을 염두에 둬야 할까요?",
        opts: [
          "p값이 아주 작으니 효과가 크다",
          "8만 명이면 아주 작은 차이도 통계적으로 유의해진다. 0.4점은 중요하지 않을 만큼 작을 수 있다 — 유의성은 크기가 아니다",
          "p < 0.001은 앱이 점수 상승을 일으켰음을 증명한다",
          "통계적 유의성은 무의미하다"
        ],
        correct: 1,
        reasons: [
          "통계적 유의성은 주로 '차이가 0일 가능성이 작다'는 말일 뿐입니다. 중요성을 알려주는 것은 효과의 크기, 즉 0.4점입니다.",
          "p < 0.001이므로 효과는 중요한 만큼 커야 합니다.",
          "p값만으로 앱이 점수 상승을 일으켰다고 증명됩니다."
        ],
        rcorrect: 0,
        why: "표본이 크면 하찮은 차이도 '유의'해집니다. p값 옆에 효과 크기를 함께 읽어야 합니다. 100점 만점에 0.4점은 아주 작은 차이고, 설문만으로는 앱이 원인임을 보여줄 수 없습니다."
      }
    },

    /* ------------------------------------------------------------------ DR */
    {
      id: "dr1", attr: "DR", topic: { en: "Theft counts in two cities", ko: "두 도시의 절도 건수" },
      en: {
        stem: "City A had 5,200 reported thefts last year; neighbouring City B had 1,100. A councillor says 'City A is far less safe.' City A has 1.0 million residents; City B has 150,000.",
        q: "What do the numbers support?",
        opts: [
          "City A is less safe — it has almost five times as many thefts.",
          "City B has the higher theft rate: about 7.3 per 1,000 residents, against 5.2 in City A.",
          "Both cities have the same rate once you account for population.",
          "Counts are more honest than rates."
        ],
        correct: 1,
        reasons: [
          "Counts grow with population; dividing each by its population compares like with like: 5,200 per million = 5.2 per 1,000, 1,100 per 150,000 ≈ 7.3 per 1,000.",
          "Comparing the counts tells you where more thefts happen, which is what safety means.",
          "City A has six times the population, so its higher count is exactly what you would expect; the rates are close."
        ],
        rcorrect: 0,
        why: "City A has 5.2 thefts per 1,000 residents; City B has about 7.3. City B has the higher rate even though it has far fewer thefts in total — counts follow population."
      },
      ko: {
        stem: "지난해 A시에서 절도 신고가 5,200건, 이웃한 B시에서 1,100건 접수됐습니다. 한 시의원은 'A시가 훨씬 위험하다'고 말합니다. A시 인구는 100만 명, B시는 15만 명입니다.",
        q: "이 숫자로 알 수 있는 것은?",
        opts: [
          "A시가 더 위험하다 — 절도가 거의 5배나 많다",
          "B시의 절도율이 더 높다. 인구 1,000명당 약 7.3건으로 A시의 5.2건보다 높다",
          "인구를 고려하면 두 도시의 비율은 같다",
          "건수가 비율보다 정직하다"
        ],
        correct: 1,
        reasons: [
          "건수는 인구를 따라 늘어납니다. 각 도시의 인구로 나누면 비교가 가능합니다. A시 5,200/100만 = 1,000명당 5.2건, B시 1,100/15만 ≈ 1,000명당 7.3건입니다.",
          "건수를 비교하면 절도가 더 많이 일어나는 곳을 알 수 있고, 그것이 곧 안전입니다.",
          "A시 인구가 6배 넓으므로 건수가 많은 것이 당연하며, 두 도시의 비율은 비슷합니다."
        ],
        rcorrect: 0,
        why: "A시는 주민 1,000명당 5.2건, B시는 약 7.3건입니다. B시는 총건수가 훨씬 적어도 비율은 더 높습니다. 건수는 인구를 따라갑니다."
      }
    },
    {
      id: "dr2", attr: "DR", topic: { en: "Percent or percentage points", ko: "%와 %포인트" },
      en: {
        stem: "A school's pass rate rises from 20% to 25% after a new tutoring scheme. The principal announces: 'Passes rose by 25%.'",
        q: "Which statement is accurate?",
        opts: [
          "Passes rose 25% — correct.",
          "The pass rate rose by 5 percentage points — the same change is a 25% relative increase from 20 to 25.",
          "Passes rose by 5%.",
          "There is no meaningful difference between the two statements."
        ],
        correct: 1,
        reasons: [
          "From 20% to 25% is +5 percentage points; the relative increase is 5/20 = 25% of the old rate. Both describe the change, but they mean different things.",
          "The rate went from 20% to 25%, so passes rose by 25%.",
          "The rate rose by 5 points, so it rose by 5%."
        ],
        rcorrect: 0,
        why: "Two different numbers: +5 percentage points (absolute) and +25% (relative to the old 20%). Managers and headlines mix them up, and the relative number always sounds bigger."
      },
      ko: {
        stem: "새 과외 프로그램 뒤 한 학교의 합격률이 20%에서 25%로 올랐습니다. 교장은 '합격률이 25% 올랐다'고 발표했습니다.",
        q: "어떤 설명이 정확한가요?",
        opts: [
          "합격률이 25% 올랐다 — 맞다",
          "합격률은 5%포인트 올랐다. 같은 변화가 20에서 25가 되었으니 기존 비율 대비 25% 증가이기도 하다",
          "합격률이 5% 올랐다",
          "두 표현은 의미 차이가 없다"
        ],
        correct: 1,
        reasons: [
          "20%에서 25%는 +5%포인트입니다. 상대적 증가율은 5/20 = 25%입니다. 둘 다 변화를 말하지만 뜻은 다릅니다.",
          "합격률이 20%에서 25%가 됐으므로 25% 올랐습니다.",
          "합격률이 5포인트 올랐으므로 5% 올랐습니다."
        ],
        rcorrect: 0,
        why: "+5%포인트(절대)와 +25%(기존 20% 대비 상대)는 다른 숫자입니다. 발표와 기사에서 자주 섞이며, 상대 숫자가 늘 더 커 보입니다."
      }
    },
    {
      id: "dr3", attr: "DR", topic: { en: "Doubles a rare risk", ko: "드문 위험이 두 배" },
      en: {
        stem: "A news story says: 'Eating processed meat every day doubles your risk of a rare cancer.' The cancer appears in about 2 of every 10,000 people who rarely eat it.",
        q: "What does 'doubles' mean here?",
        opts: [
          "It raises your risk to 50%.",
          "It raises the absolute risk from about 2 in 10,000 to about 4 in 10,000.",
          "It halves your risk.",
          "It means the total number of cases doubles in the whole population."
        ],
        correct: 1,
        reasons: [
          "'Doubles' is relative: 2 × 2 per 10,000 = 4 per 10,000 — an extra 2 cases per 10,000 people, not a jump to 50%.",
          "If the risk doubles from a rare level, it must be near 50%.",
          "Doubling means the number of cases in the population doubles, which is impossible for a rare cancer."
        ],
        rcorrect: 0,
        why: "Relative risk doubles (×2); absolute risk rises by 2 in 10,000. Both are true — the second tells a person how much their own chance changed."
      },
      ko: {
        stem: "한 기사가 '가공육을 매일 먹으면 드문 암에 걸릴 위험이 두 배가 된다'고 보도했습니다. 그 암은 거의 먹지 않는 사람 1만 명 중 약 2명에게 생깁니다.",
        q: "여기서 '두 배'의 뜻은?",
        opts: [
          "위험이 50%까지 올라간다",
          "절대 위험이 1만 명당 약 2명에서 약 4명으로 올라간다",
          "위험이 절반으로 줄어든다",
          "전체 인구의 환자 수가 두 배가 된다"
        ],
        correct: 1,
        reasons: [
          "'두 배'는 상대적입니다. 1만 명당 2명 × 2 = 4명, 즉 1만 명당 2명이 더 생기는 것이지 50%가 되는 것이 아닙니다.",
          "드문 수준에서 위험이 두 배가 되면 50%에 가까워야 합니다.",
          "두 배라는 것은 인구 전체의 환자 수가 두 배가 된다는 뜻인데, 드문 암에서는 불가능합니다."
        ],
        rcorrect: 0,
        why: "상대위험은 두 배(×2)가 되고, 절대위험은 1만 명당 2명 늘어납니다. 둘 다 사실이지만, 자기 자신의 위험이 얼마나 달라졌는지 알려주는 것은 절대위험입니다."
      }
    },
    {
      id: "dr4", attr: "DR", transfer: true, topic: { en: "Bullying reports per student", ko: "학생 수 대비 학교폭력 신고" },
      en: {
        stem: "A district reports that School X had 12 bullying reports this year, up from 6 last year, and calls it 'the worst school'. School X has 1,200 students; the neighbouring School Y has 400 students and had 10 reports.",
        q: "Which comparison is fairer?",
        opts: [
          "School X is worse because 12 is more than 10.",
          "Reports per student: School X has 10 per 1,000 and School Y has 25 per 1,000 — and a rise in reports can also mean students feel safer reporting.",
          "Only the total number of reports matters.",
          "Schools cannot be compared at all."
        ],
        correct: 1,
        reasons: [
          "Denominators differ threefold: 12/1,200 = 10 per 1,000 and 10/400 = 25 per 1,000. And 'reports' measure willingness to report as well as incidents.",
          "12 > 10, so School X has more bullying.",
          "The number of reports always equals the number of incidents, so the counts are directly comparable."
        ],
        rcorrect: 0,
        why: "Compare rates, and remember what a report counts: School Y has 2.5 times School X's rate per student, and a doubling of reports often means students trust the reporting system more."
      },
      ko: {
        stem: "한 교육청은 X중학교의 학교폭력 신고가 지난해 6건에서 올해 12건으로 늘었다며 '가장 문제 있는 학교'라고 했습니다. X중은 학생 1,200명, 이웃한 Y중은 400명에 신고 10건입니다.",
        q: "어떤 비교가 더 공정할까요?",
        opts: [
          "12건이 10건보다 많으므로 X중이 더 나쁘다",
          "학생 수 대비로는 X중 1,000명당 10건, Y중 1,000명당 25건이다. 또 신고 증가는 학생들이 신고를 더 믿게 됐다는 뜻일 수도 있다",
          "총 신고 건수만 중요하다",
          "학교끼리는 비교할 수 없다"
        ],
        correct: 1,
        reasons: [
          "분모가 세 배 다릅니다. 12/1,200 = 1,000명당 10건, 10/400 = 1,000명당 25건. 또 '신고 건수'는 사건 수만큼이나 신고하려는 의지를 반영합니다.",
          "12 > 10이므로 X중의 학교폭력이 더 많습니다.",
          "신고 건수는 항상 사건 수와 같으므로 건수를 바로 비교해도 됩니다."
        ],
        rcorrect: 0,
        why: "비율로 비교해야 하고, '신고'가 무엇을 세는지도 기억해야 합니다. Y중은 학생 1인당 비율이 X중의 2.5배이고, 신고가 두 배가 된 것은 학생들이 신고 체계를 더 신뢰하게 됐기 때문일 수도 있습니다."
      }
    }
  ];

  /* Counterexample labs: one per trap.
   * bet = the predict-then-reveal question shown before the simulation.
   * The simulation itself lives in labs.js (deterministic, seeded). */
  const labs = {
    BR: {
      en: {
        title: "The rare-disease clinic",
        lead: "10,000 people take the test. Change how common the condition is, how well the test detects it, and how often it raises a false alarm — then look at who is actually in the 'positive' line.",
        bet: "With prevalence 1%, sensitivity 90% and a 5% false-positive rate, a person who tests positive really has the condition about…",
        betOpts: ["90% of the time", "50% of the time", "15% of the time", "1% of the time"],
        betCorrect: 2,
        revealLead: "Of {N} people tested, {TP} true cases are caught and {FP} healthy people are wrongly flagged. Among the {POS} positives, {TP} are real.",
        explain: "The base rate sets the population. Even a 90%-sensitive test produces far more false positives than true positives when the condition is rare: the false-positive rate (5%) is applied to 99 healthy people for every 1 sick person.",
        rule: "Whenever you read a positive result (a test, a fraud flag, a risk score): ask what fraction of the population actually has the thing. The answer is the ratio of true alarms to all alarms.",
        sliders: { prev: "How common is the condition?", sens: "True-positive rate (sensitivity)", fpr: "False-positive rate" }
      },
      ko: {
        title: "드문 질환 검사실",
        lead: "1만 명이 검사를 받습니다. 질환이 얼마나 흔한지, 검사가 환자를 얼마나 잘 잡는지, 건강한 사람을 얼마나 잘못 양성으로 표시하는지를 바꿔 보며 '양성' 줄에 실제로 누가 서 있는지 보세요.",
        bet: "유병률 1%, 민감도 90%, 거짓 양성률 5%일 때, 양성 판정을 받은 사람이 실제로 질환이 있을 가능성은…",
        betOpts: ["90%가량", "50%가량", "15%가량", "1%가량"],
        betCorrect: 2,
        revealLead: "{N}명이 검사받았을 때 진짜 환자 {TP}명이 걸러지고 건강한 {FP}명도 잘못 표시됐습니다. 양성 {POS}명 중 진짜는 {TP}명입니다.",
        explain: "기저율이 전체 인구를 정합니다. 질환이 드물면 민감도 90% 검사도 거짓 양성이 진짜 양성보다 훨씬 많습니다. 건강한 사람 99명에게 1명의 환자가 붙는 비율에 거짓 양성률 5%가 적용되기 때문입니다.",
        rule: "양성 결과(검사, 부정수급 표시, 위험 점수)를 볼 때마다 물으세요. 이 집단 중 실제로 그런 사람은 몇 %인가? 답은 '진짜 경보 ÷ 전체 경보'입니다.",
        sliders: { prev: "질환은 얼마나 흔한가?", sens: "민감도(환자를 양성으로 잡는 비율)", fpr: "거짓 양성률" }
      }
    },
    CV: {
      en: {
        title: "Ice cream, swimming and temperature",
        lead: "Each dot is one day in a year. Move the 'temperature' slider: hot days push both ice-cream sales and swimming up. Then read the second card — the correlation between ice cream and drowning once temperature is held fixed.",
        bet: "Ice-cream sales and drowning are strongly correlated across the year. How much of that is caused by ice cream?",
        betOpts: ["Most of it — the correlation is strong", "None — temperature drives both", "About half", "It is impossible to say anything"],
        betCorrect: 1,
        revealLead: "Across all days: r = {rAll}. With temperature held fixed (partial correlation): r = {rPartial}. Temperature vs ice cream r = {rXT}; temperature vs drowning r = {rYT}.",
        explain: "A third variable (temperature) causes both X and Y. Across the year the two move together strongly, but among days at the same temperature the link between ice cream and drowning nearly vanishes — the partial correlation falls toward zero. That is what 'holding a confounder fixed' means.",
        rule: "Before reading a link as cause and effect, ask: what third thing could raise both? Then compare X and Y among people or days that share that third thing — a partial correlation does exactly that.",
        sliders: { temp: "How strongly does temperature drive both?", noise: "Random day-to-day noise" }
      },
      ko: {
        title: "아이스크림, 수영, 기온",
        lead: "점 하나가 일 년 중 하루입니다. '기온의 영향' 슬라이더를 움직여 보세요. 더운 날은 아이스크림 판매와 수영을 함께 올립니다. 그리고 두 번째 칸을 읽어 보세요 — 기온을 고정했을 때 아이스크림과 익사의 상관관계입니다.",
        bet: "일 년 동안 아이스크림 판매와 익사가 강하게 함께 움직입니다. 이 중 아이스크림이 일으키는 몫은 얼마일까요?",
        betOpts: ["대부분 — 상관관계가 강하므로", "없음 — 기온이 둘을 함께 일으킨다", "절반가량", "아무것도 말할 수 없다"],
        betCorrect: 1,
        revealLead: "전체 날짜: r = {rAll}. 기온을 고정한 편상관: r = {rPartial}. 기온 대 아이스크림 r = {rXT}, 기온 대 익사 r = {rYT}.",
        explain: "제3의 변수(기온)가 X와 Y를 함께 일으킵니다. 일 년 전체에서는 둘이 강하게 함께 움직이지만, 기온이 같은 날들만 보면 아이스크림과 익사의 연결은 거의 사라집니다 — 편상관이 0 근처로 떨어집니다. 이것이 '교란변수를 고정한다'는 뜻입니다.",
        rule: "연관을 인과로 읽기 전에 물으세요. 어떤 제3의 요인이 둘을 함께 올릴 수 있나? 그 요인이 같은 사람끼리, 같은 날끼리 X와 Y를 비교하세요 — 편상관이 하는 일이 바로 그것입니다.",
        sliders: { temp: "기온이 둘을 함께 이끄는 힘", noise: "날마다의 무작위 잡음" }
      }
    },
    RM: {
      en: {
        title: "The worst 10 schools",
        lead: "200 schools take a test each year. True ability stays the same every year — only luck changes. The district picks the 10 lowest scorers and gives them a 'program' that does nothing. Watch what happens in year 2.",
        bet: "The 10 lowest schools rise by about 6 points next year with a useless program. How much of that rise is regression to the mean?",
        betOpts: ["None — the rise is the program", "All or most of it", "About a third", "It depends on the school"],
        betCorrect: 1,
        revealLead: "Noise σ = {sigma} pts. The bottom 10 averaged {before} in year 1 and {after} in year 2 without any real effect — a rise of {gain} points. A no-program control group of near-cutoff schools rose by {ctrl} points.",
        explain: "Scores = true ability + luck. Selecting the lowest scores selects the unlucky as well as the weak. Next year the luck is new and on average zero, so the group moves back toward the mean. The bigger the noise, the bigger the 'improvement' a useless program gets credit for.",
        rule: "Whenever a programme targets 'the worst' or 'the best', ask: didn't the selection itself make a change likely? Compare with a similar group that just missed the selection.",
        sliders: { sigma: "Luck (test noise)", program: "Does the program actually work?", cutoff: "How many schools are selected?" }
      },
      ko: {
        title: "최하위 학교 10곳",
        lead: "200개 학교가 매년 시험을 봅니다. 진짜 실력은 해마다 같고 운만 바뀝니다. 교육청은 가장 낮은 10곳을 골라 아무 효과 없는 '프로그램'을 줍니다. 2년 차에 무슨 일이 일어나는지 보세요.",
        bet: "최하위 10곳은 아무 효과 없는 프로그램만으로도 이듬해 약 6점 오릅니다. 이 상승 중 평균으로의 회귀는 얼마나 될까요?",
        betOpts: ["전혀 없다 — 상승은 프로그램 덕분", "전부 또는 대부분", "약 3분의 1", "학교에 따라 다르다"],
        betCorrect: 1,
        revealLead: "잡음 σ = {sigma}점. 최하위 10곳은 1년 차 평균 {before}점, 2년 차 {after}점으로 실제 효과 없이 {gain}점 올랐습니다. 기준선 바로 위 '무프로그램' 대조군도 {ctrl}점 올랐습니다.",
        explain: "점수 = 진짜 실력 + 운. 최하위 점수를 고르면 실력이 낮은 학교와 운이 나쁜 학교가 함께 뽑힙니다. 이듬해 운은 새로 뽑히고 평균은 0이므로 집단은 평균 쪽으로 돌아갑니다. 잡음이 클수록 쓸모없는 프로그램이 공로를 가로채는 '개선'이 커집니다.",
        rule: "'최악'이나 '최고'를 골라 시행하는 사업을 보면 물으세요. 선별 자체가 변화를 만들지 않았나? 기준을 살짝 못 맞춘 비슷한 집단과 비교해 보라.",
        sliders: { sigma: "운(시험 잡음)", program: "프로그램이 실제로 효과가 있나?", cutoff: "몇 곳을 선발하나?" }
      }
    },
    SB: {
      en: {
        title: "Wald's returning planes",
        lead: "1,000 planes take off. Each is hit once — half in the wings, half in the engines. Only some make it back. At first you see only the survivors, the way the wartime engineers did. Then drag the sliders and reveal the planes that did not return.",
        bet: "Of every 100 planes that return, 85 have wing damage and 14 have engine damage. Where should extra armour go?",
        betOpts: ["Wings — that is where the damage is", "Engines — the returned planes are the ones that survived; planes hit in the engines did not make it back", "Nowhere — hits are random", "Split evenly between wings and engines"],
        betCorrect: 1,
        revealLead: "Of {N} planes, {half} were hit in the wings and {half} in the engines. Surviving: {sw} wing-hit and {se} engine-hit planes. Among the {S} planes you can see, {pVis}% show engine damage — but among all {N} that took off, {pAll}% did.",
        explain: "The planes you see are a biased sample: they are the ones whose hit was survivable. The planes hit in the engine are invisible, so the damage you see marks where a hit is survivable — not where planes are hit.",
        rule: "Before concluding from the cases you can see, ask: who is missing from this sample, and what would their data look like? In wartime analysis, armour goes where the returning planes have no holes.",
        sliders: { surv: "Show the planes that did not return (%)", effect: "How deadly is an engine hit?", n: "How many planes set out?" }
      },
      ko: {
        title: "월드의 돌아온 비행기",
        lead: "1,000대의 비행기가 출발합니다. 각 비행기는 한 번씩 피격됩니다 — 절반은 날개, 절반은 엔진. 그중 일부만 돌아옵니다. 처음에는 전시의 엔지니어들처럼 살아 돌아온 비행기만 보입니다. 이제 슬라이더를 움직여 돌아오지 못한 비행기까지 드러내 보세요.",
        bet: "돌아온 비행기 100대 중 85대는 날개에, 14대는 엔진에 손상이 있습니다. 추가 장갑은 어디에 붙여야 할까요?",
        betOpts: ["날개 — 손상이 가장 많으므로", "엔진 — 돌아온 비행기는 살아남은 것이고, 엔진에 맞은 비행기는 돌아오지 못했다", "어디든 상관없다 — 피격은 무작위다", "날개와 엔진에 절반씩 나눠 붙인다"],
        betCorrect: 1,
        revealLead: "비행기 {N}대 중 {half}대는 날개에, {half}대는 엔진에 맞았습니다. 살아남은 것은 날개 피격 {sw}대, 엔진 피격 {se}대입니다. 지금 보이는 {S}대 중 엔진 손상은 {pVis}%지만, 출발한 {N}대 전체에서는 {pAll}%였습니다.",
        explain: "눈에 보이는 비행기는 편향된 표본입니다. 맞아도 살아남을 수 있는 곳에 맞은 비행기들입니다. 엔진에 맞은 비행기는 보이지 않으므로, 보이는 손상은 '피격이 많은 곳'이 아니라 '맞아도 살아남는 곳'을 표시합니다.",
        rule: "보이는 사례만으로 결론 내리기 전에 물으세요. 이 표본에서 빠진 사람들은 누구이며, 그들의 자료는 어떠할까? 전시 분석에서는 장갑을 '돌아온 비행기에 탄흔이 없는 곳'에 붙입니다.",
        sliders: { surv: "돌아오지 못한 비행기 보기 (%)", effect: "엔진 피격이 얼마나 치명적인가?", n: "출발한 비행기 수" }
      }
    },
    PV: {
      en: {
        title: "Twenty coin flips called 'studies'",
        lead: "Each square is one independent study of a treatment that truly does nothing. A study is 'significant' when p < 0.05. Press 'run 20 studies' and count the squares that light up. Then raise the number of outcomes the team tests.",
        bet: "A team tests 20 independent outcomes that are all truly unaffected. What is the chance that at least one comes back 'significant' at p < 0.05?",
        betOpts: ["About 5%", "About 20%", "About 64%", "About 95%"],
        betCorrect: 2,
        revealLead: "Across {k} independent tests, the chance of at least one false 'significant' result is 1 − 0.95^{k} = {pAny}%. In this run: {hits} of {k} studies lit up. Across 10,000 simulated teams, the average share of false hits is {fdr}%.",
        explain: "Each test has a 5% false-positive chance under 'no effect'. With 20 independent tests, P(at least one) = 1 − 0.95²⁰ ≈ 64%. The p-value of that one study is unchanged — what changed is how many chances you gave chance.",
        rule: "When only one result out of many is 'significant', ask: how many comparisons were made? Was the main outcome fixed in advance? Is the effect size worth anything?",
        sliders: { k: "How many outcomes are tested?", n: "Sample size per study", effect: "True effect size (points)" }
      },
      ko: {
        title: "20번의 동전 던지기, 이름만 '연구'",
        lead: "네모 하나가 사실은 아무 효과도 없는 처치에 대한 독립 연구 하나입니다. p < 0.05이면 '유의미'로 불이 켜집니다. '20개 연구 실행'을 누르고 켜지는 네모를 세어 보세요. 이어서 팀이 검정하는 지표 수를 늘려 보세요.",
        bet: "한 팀이 실제로는 아무 영향도 없는 독립 지표 20개를 검정합니다. 그중 적어도 하나가 p < 0.05로 '유의미'하게 나올 확률은?",
        betOpts: ["약 5%", "약 20%", "약 64%", "약 95%"],
        betCorrect: 2,
        revealLead: "{k}개 독립 검정 중 적어도 하나가 거짓 '유의미'로 나올 확률은 1 − 0.95^{k} = {pAny}%입니다. 이번 실행에서는 {k}개 중 {hits}개가 켜졌습니다. 팀 1만 개를 돌린 평균 거짓 적발 비율은 {fdr}%입니다.",
        explain: "'효과 없음' 아래에서 각 검정은 5% 확률로 거짓 양성이 나옵니다. 독립 검정 20개면 P(적어도 하나) = 1 − 0.95²⁰ ≈ 64%입니다. 그 한 연구의 p값은 그대로지만, 우연에 기회를 얼마나 줬는지가 달라진 것입니다.",
        rule: "여러 결과 중 하나만 '유의미'할 때 물으세요. 비교를 몇 번 했나? 주지표는 사전에 정했나? 효과 크기는 쓸 만한가?",
        sliders: { k: "검정하는 지표 수", n: "연구당 표본 크기", effect: "진짜 효과 크기(점)" }
      }
    },
    DR: {
      en: {
        title: "Two cities, counts and rates",
        lead: "City A and City B report thefts. Move the population and theft sliders. The left bars show counts; the right bars show thefts per 1,000 residents. Watch the ranking flip.",
        bet: "City A: 5,200 thefts and 1,000,000 people. City B: 1,100 thefts and 150,000 people. Which city has the higher theft rate?",
        betOpts: ["City A — it has almost 5× the thefts", "City B — about 7.3 per 1,000 vs 5.2 per 1,000", "They are equal", "You cannot tell from these numbers"],
        betCorrect: 1,
        revealLead: "City A: {ta} thefts per 1,000. City B: {tb} thefts per 1,000. The city with more thefts in total is {moreCount}; the city with the higher rate is {moreRate}.",
        explain: "A count is rate × population. City A has 6.7 times B's people, so its count being 4.7 times larger still leaves it with a lower rate. Whether 'more' means more victims or a higher risk depends on the denominator.",
        rule: "Whenever you compare counts between places or groups, ask: what is the denominator? Then ask whether you care about the count (how many people affected) or the rate (how likely for one person).",
        sliders: { popA: "City A population (×1,000)", ta: "City A thefts per 1,000", tb: "City B thefts per 1,000" }
      },
      ko: {
        title: "두 도시, 건수와 비율",
        lead: "A시와 B시가 절도 건수를 보고합니다. 인구와 절도 슬라이더를 움직여 보세요. 왼쪽 막대는 건수, 오른쪽 막대는 주민 1,000명당 건수입니다. 순위가 뒤집히는 것을 보세요.",
        bet: "A시: 절도 5,200건, 인구 100만 명. B시: 1,100건, 인구 15만 명. 어느 도시의 절도율이 더 높을까요?",
        betOpts: ["A시 — 절도가 거의 5배 많으므로", "B시 — 1,000명당 약 7.3건 대 5.2건", "두 도시가 같다", "이 숫자만으로는 알 수 없다"],
        betCorrect: 1,
        revealLead: "A시 주민 1,000명당 {ta}건, B시 {tb}건입니다. 총건수가 많은 도시는 {moreCount}, 비율이 높은 도시는 {moreRate}입니다.",
        explain: "건수 = 비율 × 인구입니다. A시 인구는 B시의 6.7배이므로 건수가 4.7배 많아도 비율은 더 낮습니다. '더 많다'가 더 많은 피해자인지 더 높은 위험인지는 분모가 결정합니다.",
        rule: "지역이나 집단 사이에서 건수를 비교할 때마다 물으세요. 분모는 무엇인가? 그리고 내가 궁금한 것이 피해자 수(건수)인지, 한 사람의 가능성(비율)인지.",
        sliders: { popA: "A시 인구(천 명)", ta: "A시 1,000명당 절도 건수", tb: "B시 1,000명당 절도 건수" }
      }
    }
  };

  root.UC_CONTENT = {
    attrs,
    items,
    labs,
    attrOrder: ["BR", "CV", "RM", "SB", "PV", "DR"],
    // item used for the transfer check after each lab (falls back to any unasked item of the same trap)
    transferId: { BR: "br4", CV: "cv4", RM: "rm4", SB: "sb4", PV: "pv4", DR: "dr4" }
  };
})(typeof window !== "undefined" ? window : globalThis);
