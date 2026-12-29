const MOLECULES = {
    ch4: {
        name: '메테인',
        formula: 'CH₄',
        atoms: { C: 1, H: 4 },
        symbolStr: 'C H H H H',
        offsets: [{t:'C', x:0, y:0}, {t:'H', x:0, y:-35}, {t:'H', x:0, y:35}, {t:'H', x:-35, y:0}, {t:'H', x:35, y:0}]
    },
    ch: {
        name: '메틸리다인',
        formula: 'CH',
        atoms: { C: 1, H: 1 },
        symbolStr: 'C H',
        offsets: [{t:'C', x:-15, y:0}, {t:'H', x:15, y:0}],
        unstable: true
    },
    ch2: {
        name: '메틸렌',
        formula: 'CH₂',
        atoms: { C: 1, H: 2 },
        symbolStr: 'C H H',
        offsets: [{t:'C', x:0, y:0}, {t:'H', x:-25, y:20}, {t:'H', x:25, y:20}],
        unstable: true
    },
    ch3: {
        name: '메틸기',
        formula: 'CH₃',
        atoms: { C: 1, H: 3 },
        symbolStr: 'C H H H',
        offsets: [{t:'C', x:0, y:0}, {t:'H', x:-30, y:0}, {t:'H', x:15, y:-28}, {t:'H', x:15, y:28}],
        unstable: true
    },
    o2: {
        name: '산소',
        formula: 'O₂',
        atoms: { O: 2 },
        symbolStr: 'O O',
        offsets: [{t:'O', x:-22, y:0}, {t:'O', x:22, y:0}]
    },
    co2: {
        name: '이산화 탄소',
        formula: 'CO₂',
        atoms: { C: 1, O: 2 },
        symbolStr: 'C O O',
        offsets: [{t:'C', x:0, y:0}, {t:'O', x:-40, y:0}, {t:'O', x:40, y:0}]
    },
    co: {
        name: '일산화 탄소',
        formula: 'CO',
        atoms: { C: 1, O: 1 },
        symbolStr: 'C O',
        offsets: [{t:'C', x:-20, y:0}, {t:'O', x:20, y:0}],
        unstable: true
    },
    h2o: {
        name: '물',
        formula: 'H₂O',
        atoms: { H: 2, O: 1 },
        symbolStr: 'H H O',
        offsets: [{t:'O', x:0, y:0}, {t:'H', x:-30, y:30}, {t:'H', x:30, y:30}]
    },
    oh: {
        name: '수산기',
        formula: 'OH',
        atoms: { O: 1, H: 1 },
        symbolStr: 'O H',
        offsets: [{t:'O', x:-18, y:0}, {t:'H', x:18, y:0}],
        unstable: true
    },
    cu: {
        name: '구리',
        formula: 'Cu',
        atoms: { Cu: 1 },
        symbolStr: 'Cu',
        offsets: [{t:'Cu', x:0, y:0}]
    },
    cuo: {
        name: '산화 구리(II)',
        formula: 'CuO',
        atoms: { Cu: 1, O: 1 },
        symbolStr: 'Cu O',
        offsets: [{t:'Cu', x:-20, y:0}, {t:'O', x:20, y:0}]
    },
    h2: {
        name: '수소',
        formula: 'H₂',
        atoms: { H: 2 },
        symbolStr: 'H H',
        offsets: [{t:'H', x:-20, y:0}, {t:'H', x:20, y:0}]
    },
    nh3: {
        name: '암모니아',
        formula: 'NH₃',
        atoms: { N: 1, H: 3 },
        symbolStr: 'N H H H',
        offsets: [{t:'N', x:0, y:-5}, {t:'H', x:-25, y:25}, {t:'H', x:0, y:35}, {t:'H', x:25, y:25}]
    },
    nh: {
        name: '이미드기',
        formula: 'NH',
        atoms: { N: 1, H: 1 },
        symbolStr: 'N H',
        offsets: [{t:'N', x:-18, y:0}, {t:'H', x:18, y:0}],
        unstable: true
    },
    nh2: {
        name: '아미노기',
        formula: 'NH₂',
        atoms: { N: 1, H: 2 },
        symbolStr: 'N H H',
        offsets: [{t:'N', x:0, y:0}, {t:'H', x:-25, y:20}, {t:'H', x:25, y:20}],
        unstable: true
    },
    hcl: {
        name: '염화 수소',
        formula: 'HCl',
        atoms: { H: 1, Cl: 1 },
        symbolStr: 'H Cl',
        offsets: [{t:'H', x:-20, y:0}, {t:'Cl', x:20, y:0}]
    },
    mg: {
        name: '마그네슘',
        formula: 'Mg',
        atoms: { Mg: 1 },
        symbolStr: 'Mg',
        offsets: [{t:'Mg', x:0, y:0}]
    },
    mgcl2: {
        name: '염화 마그네슘',
        formula: 'MgCl₂',
        atoms: { Mg: 1, Cl: 2 },
        symbolStr: 'Cl Mg Cl',
        offsets: [{t:'Mg', x:0, y:0}, {t:'Cl', x:-45, y:0}, {t:'Cl', x:45, y:0}]
    },
    n2: {
        name: '질소',
        formula: 'N₂',
        atoms: { N: 2 },
        symbolStr: 'N N',
        offsets: [{t:'N', x:-22, y:0}, {t:'N', x:22, y:0}]
    },
    h2o2: {
        name: '과산화 수소',
        formula: 'H₂O₂',
        atoms: { H: 2, O: 2 },
        symbolStr: 'H O O H',
        offsets: [{t:'O', x:-15, y:0}, {t:'O', x:15, y:0}, {t:'H', x:-45, y:20}, {t:'H', x:45, y:20}]
    },
    nacl: {
        name: '염화 나트륨',
        formula: 'NaCl',
        atoms: { Na: 1, Cl: 1 },
        symbolStr: 'Na Cl',
        offsets: [{t:'Na', x:-20, y:0}, {t:'Cl', x:20, y:0}]
    },
    agno3: {
        name: '질산 은',
        formula: 'AgNO₃',
        atoms: { Ag: 1, N: 1, O: 3 },
        symbolStr: 'Ag N O O O',
        offsets: [{t:'Ag', x:-45, y:0}, {t:'N', x:0, y:0}, {t:'O', x:0, y:-35}, {t:'O', x:30, y:20}, {t:'O', x:-30, y:20}]
    },
    agcl: {
        name: '염화 은',
        formula: 'AgCl',
        atoms: { Ag: 1, Cl: 1 },
        symbolStr: 'Ag Cl',
        offsets: [{t:'Ag', x:-22, y:0}, {t:'Cl', x:22, y:0}]
    },
    nano3: {
        name: '질산 나트륨',
        formula: 'NaNO₃',
        atoms: { Na: 1, N: 1, O: 3 },
        symbolStr: 'Na N O O O',
        offsets: [{t:'Na', x:-40, y:0}, {t:'N', x:5, y:0}, {t:'O', x:5, y:-35}, {t:'O', x:35, y:20}, {t:'O', x:-25, y:20}]
    },
    mgo: {
        name: '산화 마그네슘',
        formula: 'MgO',
        atoms: { Mg: 1, O: 1 },
        symbolStr: 'Mg O',
        offsets: [{t:'Mg', x:-22, y:0}, {t:'O', x:22, y:0}]
    }
};

const REACTIONS = {
    hydrogen: {
        title: '수소와 산소의 반응',
        instruction: '수소(H₂)와 산소(O₂) 분자를 분산시킨 후 물(H₂O) 분자를 만드세요.',
        reactants: ['h2', 'h2', 'o2'],
        products: ['h2o', 'h2o'],
        balanceAtoms: { H: 4, O: 2 }
    },
    methane: {
        title: '메테인의 연소',
        instruction: '메테인(CH₄)과 산소(O₂) 분자를 이용해 이산화 탄소(CO₂)와 물(H₂O)을 만드세요.',
        reactants: ['ch4', 'o2', 'o2'],
        products: ['co2', 'h2o', 'h2o'],
        balanceAtoms: { C: 1, H: 4, O: 4 }
    },
    copper: {
        title: '구리의 연소',
        instruction: '구리(Cu)와 산소(O₂)를 반응시켜 산화 구리(II)(CuO)를 만드세요.',
        reactants: ['cu', 'cu', 'o2'],
        products: ['cuo', 'cuo'],
        balanceAtoms: { Cu: 2, O: 2 }
    },
    magnesium_hcl: {
        title: '염산과 마그네슘의 반응',
        instruction: '마그네슘(Mg)과 염산(HCl)을 반응시켜 수소(H₂)와 염화 마그네슘(MgCl₂)을 만드세요.',
        reactants: ['hcl', 'hcl', 'mg'],
        products: ['mgcl2', 'h2'],
        balanceAtoms: { H: 2, Cl: 2, Mg: 1 }
    },
    ammonia_synthesis: {
        title: '암모니아 생성',
        instruction: '질소(N₂)와 수소(H₂)를 이용해 암모니아(NH₃)를 만드세요.',
        reactants: ['n2', 'h2', 'h2', 'h2'],
        products: ['nh3', 'nh3'],
        balanceAtoms: { N: 2, H: 6 }
    },
    h2o2_decomposition: {
        title: '과산화 수소의 분해',
        instruction: '과산화 수소(H₂O₂)를 물(H₂O)과 산소(O₂)로 분해하세요.',
        reactants: ['h2o2', 'h2o2'],
        products: ['h2o', 'h2o', 'o2'],
        balanceAtoms: { H: 4, O: 4 }
    },
    silver_nitrate_reaction: {
        title: '염화 나트륨과 질산 은의 반응',
        instruction: '염화 나트륨(NaCl)과 질산 은(AgNO₃)을 반응시켜 염화 은(AgCl)과 질산 나트륨(NaNO₃)을 만드세요.',
        reactants: ['nacl', 'agno3'],
        products: ['agcl', 'nano3'],
        balanceAtoms: { Na: 1, Cl: 1, Ag: 1, N: 1, O: 3 }
    },
    magnesium_combustion: {
        title: '마그네슘의 연소',
        instruction: '마그네슘(Mg)과 산소(O₂)를 연소시켜 산화 마그네슘(MgO)을 만드세요.',
        reactants: ['mg', 'mg', 'o2'],
        products: ['mgo', 'mgo'],
        balanceAtoms: { Mg: 2, O: 2 }
    }
};
