/**
 * Biological Stage Data for Mitosis and Meiosis
 */

const STAGE_DATA = {
  mitosis: [
    {
      id: 'interphase',
      name: '간기 (Interphase)',
      phaseCode: 'G1/S/G2',
      summary: '세포가 성장하고 DNA를 복제합니다.',
      details: '세포 분열을 준비하는 단계로, nuclear membrane(핵막) 안에서 DNA가 염색사(Chromatin) 형태로 존재하며 DNA량이 2배로 복제(S기)됩니다. 중심체(Centrosome)도 2개로 복제됩니다.',
      chromosomeFormula: '2n = 4 (DNA량 2 -> 4)',
      keyEvents: [
        'DNA 복제 (S기)',
        '중심체 2개로 복제',
        '염색사 형태로 존재 (응축 전)'
      ],
      highlights: 'DNA replication & Cell growth'
    },
    {
      id: 'prophase',
      name: '전기 (Prophase)',
      phaseCode: 'Prophase',
      summary: '염색체가 응축되고 방추사가 형성됩니다.',
      details: '염색사가 꼬이고 응축되어 두 개의 자매 염색분체(Sister chromatids)로 이루어진 X자 모양의 염색체가 나타납니다. 핵막과 인이 사라지고, 중심체에서 방추사(Spindle fibers)가 형성되기 시작합니다.',
      chromosomeFormula: '2n = 4',
      keyEvents: [
        '염색사 -> 염색체 응축',
        '핵막 및 인 소멸',
        '양 양극으로 중심체 이동 및 방추사 형성'
      ],
      highlights: 'Condensation & Spindle setup'
    },
    {
      id: 'metaphase',
      name: '중기 (Metaphase)',
      phaseCode: 'Metaphase',
      summary: '염색체가 적도면에 1열로 배열됩니다.',
      details: '방추사가 염색체의 동원체(Centromere)에 결합하여 염색체들을 세포 중앙의 적도판(Metaphase plate)에 1열로 나란히 배열시킵니다. 염색체 구조가 가장 또렷하게 관찰되는 시기입니다.',
      chromosomeFormula: '2n = 4',
      keyEvents: [
        '적도면에 염색체 1열 배열',
        '방추사가 동원체(Kinetochore)에 결합',
        '염색체 관찰 최적기'
      ],
      highlights: 'Single-file alignment'
    },
    {
      id: 'anaphase',
      name: '후기 (Anaphase)',
      phaseCode: 'Anaphase',
      summary: '자매 염색분체가 분리되어 양 극으로 이동합니다.',
      details: '방추사가 짧아지면서 각 염색체의 자매 염색분체(Sister chromatids)가 분리되어 세포의 양 양극으로 당겨집니다. 분리된 각각의 염색분체는 이제 독립된 딸염색체가 됩니다.',
      chromosomeFormula: '2n = 4 (염색분체 분리)',
      keyEvents: [
        '자매 염색분체 분리',
        '방추사에 의해 양 극으로 이동',
        '모세포와 동일한 유전물질 양분'
      ],
      highlights: 'Sister chromatid separation'
    },
    {
      id: 'telophase',
      name: '말기 (Telophase)',
      phaseCode: 'Telophase',
      summary: '핵막이 재형성되고 염색체가 풀립니다.',
      details: '양 극에 도달한 염색체가 다시 풀어져 염색사 형태가 되고, 각 그룹 주위에 새로운 핵막과 인이 형성되어 2개의 딸핵이 만들어집니다. 방추사는 사라집니다.',
      chromosomeFormula: '2n (딸핵 2개 형성)',
      keyEvents: [
        '새로운 핵막 및 인 재형성',
        '염색체 -> 염색사 풀어짐',
        '방추사 소멸'
      ],
      highlights: 'Nuclear envelope reformation'
    },
    {
      id: 'cytokinesis',
      name: '세포질 분열 (Cytokinesis)',
      phaseCode: 'Cytokinesis',
      summary: '세포질이 분리되어 2개의 동일한 딸세포가 완성됩니다.',
      details: '세포 중앙의 적도면에 세포질 함입(Cleavage furrow)이 일어나 세포가 둘로 잘라집니다. 결과적으로 모세포와 유전적으로 완전히 동일한 2개의 Diploid(2n) 딸세포가 형성됩니다.',
      chromosomeFormula: '2n -> 2n (딸세포 2개)',
      keyEvents: [
        '세포질 함입 (동물세포)',
        '완전한 2개의 딸세포 형성',
        '유전 정보 100% 모세포와 동일'
      ],
      highlights: '2 Identical Diploid (2n) Cells'
    }
  ],

  meiosis: [
    {
      id: 'interphase1',
      name: '간기 I (Interphase I)',
      phaseCode: 'Meiosis I - Interphase',
      summary: 'DNA 복제 및 세포 성장.',
      details: '체세포 분열 간기와 마찬가지로 S기에 DNA가 복제되어 2배로 증가합니다. 세포 분열에 필요한 에너지와 단백질을 합성합니다.',
      chromosomeFormula: '2n = 4 (DNA량 2 -> 4)',
      keyEvents: [
        'DNA 복제',
        '중심체 복제',
        '감수 1분열 준비'
      ],
      highlights: 'DNA Replication'
    },
    {
      id: 'prophase1',
      name: '전기 I (Prophase I)',
      phaseCode: 'Meiosis I - Prophase',
      summary: '상동 염색체가 접합하여 2가 염색체를 이룹니다.',
      details: '상동 염색체(Homologous chromosomes)끼리 나란히 접합하여 2가 염색체(Tetrad)를 형성합니다. 이 시뮬레이션은 중학교 학습 범위에 맞춰 상동 염색체의 접합과 이후 분리 과정을 중심으로 보여줍니다.',
      chromosomeFormula: '2n = 4 (2가 염색체 형성)',
      keyEvents: [
        '상동 염색체 접합 -> 2가 염색체(Tetrad)',
        '핵막 소멸 및 방추사 형성'
      ],
      highlights: 'Homologous chromosome pairing'
    },
    {
      id: 'metaphase1',
      name: '중기 I (Metaphase I)',
      phaseCode: 'Meiosis I - Metaphase',
      summary: '2가 염색체(상동 염색체 쌍)가 적도면에 나란히 배열됩니다.',
      details: '체세포 분열과 달리 2가 염색체(상동 염색체 쌍)가 적도판에 2열로 쌍을 이루어 배열됩니다. 이때 부계/모계 염색체의 배치는 무작위(독립의 법칙)로 이루어집니다.',
      chromosomeFormula: '2n = 4 (2가 염색체 2열 배열)',
      keyEvents: [
        '2가 염색체 쌍이 적도면에 배열',
        '방추사가 상동 염색체 각각에 결합'
      ],
      highlights: 'Tetrad alignment at equator'
    },
    {
      id: 'anaphase1',
      name: '후기 I (Anaphase I)',
      phaseCode: 'Meiosis I - Anaphase',
      summary: '상동 염색체가 분리되어 양 극으로 이동합니다.',
      details: '방추사에 의해 **상동 염색체(Homologous pair)**가 서로 분리되어 세포 양 극으로 당겨집니다. 자매 염색분체는 분리되지 않고 함께 이동합니다! 이 단계에서 염색체 수가 반으로 줄어듭니다 ($2n \rightarrow n$).',
      chromosomeFormula: '2n -> n (상동 염색체 분리!)',
      keyEvents: [
        '상동 염색체 분리 (자매 염색분체는 부착 유지)',
        '염색체 수 반감 (2n -> n)',
        '각 딸세포에 상동 염색체 1개씩 전달'
      ],
      highlights: 'Homologous Pair Separation (2n -> n)'
    },
    {
      id: 'telophase1',
      name: '말기 및 세포질 분열 I (Telophase I / Cytokinesis I)',
      phaseCode: 'Meiosis I - Telophase',
      summary: '1차 분열이 완료되어 n 상태의 딸세포 2개가 형성됩니다.',
      details: '양 극으로 이동한 염색체 주위에 일시적으로 핵막이 생기고 세포질 분열이 일어나 2개의 딸세포가 됩니다. 각 세포는 감축된 염색체 수($n$)를 가집니다.',
      chromosomeFormula: 'n = 2 (딸세포 2개, 각 2 염색분체)',
      keyEvents: [
        '1차 세포질 분열 완료',
        '염색체 수가 반감된 2개 딸세포 생성',
        '각 염색체는 여전히 2개의 염색분체로 구성'
      ],
      highlights: 'First division complete (2 cells, n)'
    },
    {
      id: 'prophase2',
      name: '전기 II (Prophase II)',
      phaseCode: 'Meiosis II - Prophase',
      summary: 'DNA 복제 없이 감수 2분열이 바로 시작됩니다.',
      details: '간기 II(Interkinesis)에서 DNA 복제 과정이 없으며, 바로 2개의 딸세포에서 각각 핵막이 사라지고 방추사가 다시 형성됩니다.',
      chromosomeFormula: 'n = 2 (DNA 복제 없음)',
      keyEvents: [
        'DNA 복제 단계 없음 (Interkinesis)',
        '2개의 딸세포에서 방추사 재형성',
        '핵막 소멸'
      ],
      highlights: 'No DNA replication, 2nd division starts'
    },
    {
      id: 'metaphase2',
      name: '중기 II (Metaphase II)',
      phaseCode: 'Meiosis II - Metaphase',
      summary: '각 세포의 염색체가 적도면에 1열로 배열됩니다.',
      details: '감수 2분열의 중기에서는 염색체들이 각 세포의 적도판에 체세포 분열처럼 1열로 배열됩니다. 방추사가 자매 염색분체의 동원체에 결합합니다.',
      chromosomeFormula: 'n = 2',
      keyEvents: [
        '각 딸세포의 적도면에 염색체 1열 배열',
        '방추사가 자매 염색분체 동원체에 결합'
      ],
      highlights: 'Single chromatid alignment in both cells'
    },
    {
      id: 'anaphase2',
      name: '후기 II (Anaphase II)',
      phaseCode: 'Meiosis II - Anaphase',
      summary: '자매 염색분체가 분리되어 이동합니다.',
      details: '체세포 분열 후기와 유사하게, 자매 염색분체(Sister chromatids)가 분리되어 각 세포의 양 극으로 이동합니다.',
      chromosomeFormula: 'n = 2 (염색분체 분리)',
      keyEvents: [
        '자매 염색분체 분리',
        '각 극으로 이동',
        '분리된 염색분체가 딸염색체가 됨'
      ],
      highlights: 'Sister chromatids split in both cells'
    },
    {
      id: 'telophase2',
      name: '말기 및 세포질 분열 II (Telophase II / Cytokinesis II)',
      phaseCode: 'Meiosis II - Telophase',
      summary: '염색체 수가 n인 생식세포 4개가 완성됩니다.',
      details: '핵막이 재형성되고 2차 세포질 분열이 일어납니다. 최종적으로 염색체 수가 $n$인 4개의 딸세포(생식 세포, Gametes)가 형성됩니다.',
      chromosomeFormula: 'n = 2 (딸세포 4개)',
      keyEvents: [
        '4개의 생식세포 (정자/난자) 완공',
        '염색체 수 모세포의 절반 (2n -> n)',
        '4개의 딸세포 형성'
      ],
      highlights: '4 Haploid (n) Gamete Cells'
    }
  ]
};

// Tooltip dictionary for interactive elements
const ELEMENT_TOOLTIPS = {
  centrosome: {
    title: '중심체 (Centrosome)',
    desc: '세포 분열 시 양 극으로 이동하며 방추사를 형성하고 주관하는 세포 소기관입니다.'
  },
  spindle: {
    title: '방추사 (Spindle Fibers)',
    desc: '미세관으로 구성된 실 모양 구조로, 동원체에 결합하여 염색체를 적도면에 배열시키고 양 극으로 끌어당깁니다.'
  },
  nuclearEnvelope: {
    title: '핵막 (Nuclear Envelope)',
    desc: 'DNA를 보호하는 이중막 구조로, 전기에 사라졌다가 말기에 다시 형성됩니다.'
  },
  centromere: {
    title: '동원체 (Centromere)',
    desc: '자매 염색분체가 서로 결합되어 있는 부위로, 방추사가 부착되는 동원체 단백질(Kinetochore)이 있습니다.'
  },
  chromatidPaternal: {
    title: '부계 염색분체 (Paternal Chromatid)',
    desc: '부계(아버지)로부터 물려받은 유전 정보를 가진 염색체 가닥입니다 (청색 계열 시각화).'
  },
  chromatidMaternal: {
    title: '모계 염색분체 (Maternal Chromatid)',
    desc: '모계(어머니)로부터 물려받은 유전 정보를 가진 염색체 가닥입니다 (분홍/마젠타 계열 시각화).'
  },
  tetrad: {
    title: '2가 염색체 (Tetrad)',
    desc: '감수 1분열 전기에 상동 염색체 2개가 완전히 접합하여 형성된 4개의 염색분체 구조입니다.'
  },
  cleavageFurrow: {
    title: '세포질 함입 (Cleavage Furrow)',
    desc: '동물 세포질 분열 시 미세지질 미세섬유 고리가 수축하면서 세포 중앙이 집혀 들어가는 현상입니다.'
  }
};
