// MOLECULES and REACTIONS are now loaded from molecules.js


class Atom {
    constructor(id, type, x, y, game) {
        this.id = id;
        this.type = type;
        this.x = x;
        this.y = y;
        this.game = game;
        this.vx = 0;
        this.vy = 0;
        this.isDragging = false;
        this.unstable = true;
        this.molecule = null;
        this.shakeScore = 0;
        this.element = this.createHTMLElement();
    }

    createHTMLElement() {
        const div = document.createElement('div');
        div.className = `atom ${this.type.toLowerCase()} unstable`;
        div.style.left = `${this.x}px`;
        div.style.top = `${this.y}px`;
        
        // Trick: Use random delay and duration to break synchronization
        const delay = Math.random() * -2; // Negative delay starts animation mid-cycle
        const duration = 0.1 + Math.random() * 0.1;
        div.innerHTML = `<div class="atom-inner" style="animation-delay: ${delay}s; animation-duration: ${duration}s">${this.type}</div>`;
        
        div.addEventListener('mousedown', (e) => this.onStart(e));
        div.addEventListener('touchstart', (e) => this.onStart(e), { passive: false });
        
        return div;
    }

    onStart(e) {
        if (this.game.isVerifying) return;
        e.preventDefault();
        this.isDragging = true;
        const pos = e.type === 'mousedown' ? e : e.touches[0];
        this.lastX = pos.clientX;
        this.lastY = pos.clientY;
        this.shakeScore = 0;
        
        const onMove = (e) => this.onMove(e);
        const onEnd = () => {
            this.isDragging = false;
            window.removeEventListener('mousemove', onMove);
            window.removeEventListener('mouseup', onEnd);
            window.removeEventListener('touchmove', onMove);
            window.removeEventListener('touchend', onEnd);
            this.game.checkBonding(this);
        };
        
        window.addEventListener('mousemove', onMove);
        window.addEventListener('mouseup', onEnd);
        window.addEventListener('touchmove', onMove, { passive: false });
        window.addEventListener('touchend', onEnd);
    }

    onMove(e) {
        if (!this.isDragging) return;
        const pos = e.type === 'mousemove' ? e : e.touches[0];
        const dx = pos.clientX - this.lastX;
        const dy = pos.clientY - this.lastY;
        
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist > 10) {
            this.shakeScore += dist;
        } else {
            this.shakeScore *= 0.95;
        }

        this.x += dx;
        this.y += dy;
        this.updateElementPosition();

        if (this.molecule) {
            if (this.shakeScore > 800) {
                this.molecule.break();
            } else {
                this.molecule.dragUpdate(this, dx, dy);
            }
        }

        this.lastX = pos.clientX;
        this.lastY = pos.clientY;
    }

    updateElementPosition() {
        this.element.style.left = `${this.x - 24}px`;
        this.element.style.top = `${this.y - 24}px`;
    }

    setUnstable(unstable) {
        this.unstable = unstable;
        if (unstable) {
            this.element.classList.add('unstable');
        } else {
            this.element.classList.remove('unstable');
        }
    }
}

class Molecule {
    constructor(type, atoms, game) {
        this.type = type;
        this.atoms = atoms;
        this.game = game;
        this.bonds = [];
        
        // Cleanup old molecules if merging
        const oldMols = new Set();
        atoms.forEach(a => {
            if (a.molecule) oldMols.add(a.molecule);
        });
        oldMols.forEach(m => {
            m.bonds.forEach(b => b.element.remove());
            game.molecules = game.molecules.filter(gm => gm !== m);
        });

        atoms.forEach(a => {
            a.molecule = this;
            const molData = MOLECULES[this.type];
            const isUnstable = !!(molData && molData.unstable);
            
            // Start as stable (no jitter) for the snapping phase
            a.setUnstable(false);
            
            // If the molecule is unstable (like OH), prepare synchronized jitter 
            // but delay it until snapping animation is finished (0.5s)
            if (isUnstable) {
                if (!this.syncDelay) {
                    this.syncDelay = Math.random() * -2;
                    this.syncDuration = 0.1 + Math.random() * 0.1;
                }
                
                setTimeout(() => {
                    // Only if still part of this molecule
                    if (a.molecule === this) {
                        a.setUnstable(true);
                        const inner = a.element.querySelector('.atom-inner');
                        if (inner) {
                            inner.style.animationDelay = `${this.syncDelay}s`;
                            inner.style.animationDuration = `${this.syncDuration}s`;
                        }
                    }
                }, 500);
            }
        });
        
        this.alignAtoms();
        this.createBonds();
        game.molecules.push(this);
    }

    alignAtoms() {
        const molData = MOLECULES[this.type];
        if (!molData || !molData.offsets) return;
        
        // Calculate average position to be the center of attraction
        let sumX = 0, sumY = 0;
        this.atoms.forEach(a => {
            sumX += a.x;
            sumY += a.y;
        });
        const centerX = sumX / this.atoms.length;
        const centerY = sumY / this.atoms.length;

        this.atoms.forEach((atom, i) => {
            const offset = molData.offsets[i];
            atom.element.classList.add('snapping');
            atom.x = centerX + offset.x;
            atom.y = centerY + offset.y;
            atom.updateElementPosition();
            
            // Remove snapping class after animation
            setTimeout(() => {
                atom.element.classList.remove('snapping');
            }, 500);
        });
    }

    createBonds() {
        const molData = MOLECULES[this.type];
        if (!molData || !molData.offsets) return;

        // Use a loop to keep updating bonds during the snapping animation
        const updateDuringSnap = () => {
            this.bonds.forEach(b => this.updateBond(b));
            if (this.atoms[0].element.classList.contains('snapping')) {
                requestAnimationFrame(updateDuringSnap);
            }
        };

        if (this.atoms.length > 1) {
            for (let i = 1; i < this.atoms.length; i++) {
                if (this.type === 'h2o2' || this.type === 'agno3' || this.type === 'nano3') {
                     this.addBond(this.atoms[i-1], this.atoms[i]);
                } else {
                     this.addBond(this.atoms[0], this.atoms[i]);
                }
            }
            requestAnimationFrame(updateDuringSnap);
        }
    }

    addBond(a1, a2) {
        const line = document.createElement('div');
        line.className = 'bond-line';
        this.game.canvas.appendChild(line);
        const bond = { a1, a2, element: line };
        this.bonds.push(bond);
        this.updateBond(bond);
    }

    updateBond(bond) {
        const dx = bond.a2.x - bond.a1.x;
        const dy = bond.a2.y - bond.a1.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const angle = Math.atan2(dy, dx) * 180 / Math.PI;
        
        bond.element.style.width = `${dist}px`;
        bond.element.style.left = `${bond.a1.x}px`;
        bond.element.style.top = `${bond.a1.y}px`;
        bond.element.style.transform = `rotate(${angle}deg)`;
    }

    dragUpdate(leader, dx, dy) {
        this.atoms.forEach(a => {
            if (a !== leader) {
                a.x += dx;
                a.y += dy;
                a.updateElementPosition();
            }
        });
        this.bonds.forEach(b => this.updateBond(b));
    }

    break() {
        const atoms = [...this.atoms];
        // 분자의 중심점 계산
        let sumX = 0, sumY = 0;
        atoms.forEach(a => { sumX += a.x; sumY += a.y; });
        const centerX = sumX / atoms.length;
        const centerY = sumY / atoms.length;

        this.bonds.forEach(b => b.element.remove());
        atoms.forEach(a => {
            a.molecule = null;
            a.setUnstable(true);
            
            if (!a.isDragging) {
                // 중심에서 바깥으로 밀어내는 각도 계산
                const angle = Math.atan2(a.y - centerY, a.x - centerX);
                const force = 8 + Math.random() * 7; // 튕겨나가는 힘
                a.vx = Math.cos(angle) * force;
                a.vy = Math.sin(angle) * force;
                
                // 중심점이 거의 같은 경우를 대비한 랜덤성 추가
                if (Math.abs(a.x - centerX) < 1 && Math.abs(a.y - centerY) < 1) {
                    a.vx = (Math.random() - 0.5) * 15;
                    a.vy = (Math.random() - 0.5) * 15;
                }
            }
        });
        this.game.molecules = this.game.molecules.filter(m => m !== this);
    }
}

class Game {
    constructor() {
        this.canvas = document.getElementById('game-canvas');
        this.verifyBtn = document.getElementById('verify-btn');
        this.resetBtn = document.getElementById('reset-btn');
        this.atoms = [];
        this.molecules = [];
        this.isVerifying = false;
        
        this.init();
        this.startLoop();
    }

    init() {
        this.canvas.innerHTML = '';
        this.atoms = [];
        this.molecules = [];
        this.isVerifying = false;
        this.verifyBtn.disabled = false;
        this.verifyBtn.innerText = '검증 시작';
        
        // Pick a reaction (for now, hydrogen by default or random)
        this.currentReactionKey = this.currentReactionKey || 'hydrogen';
        const reaction = REACTIONS[this.currentReactionKey];
        
        document.querySelector('.instruction-card h1').innerText = reaction.title;
        document.querySelector('.instruction-card p').innerText = reaction.instruction;

        // Spawn reactants
        reaction.reactants.forEach((molKey, i) => {
            const x = 100 + (i % 3) * 200;
            const y = 150 + Math.floor(i / 3) * 150;
            this.spawnMolecule(molKey, x, y);
        });
        
        this.verifyBtn.onclick = () => this.startVerification();
        this.resetBtn.onclick = () => this.init();
        
        const selector = document.getElementById('reaction-select');
        if (selector) {
            selector.onchange = (e) => {
                this.currentReactionKey = e.target.value;
                this.init();
            };
        }
    }

    spawnMolecule(molKey, x, y) {
        const molData = MOLECULES[molKey];
        if (!molData) return;

        const atoms = [];
        molData.offsets.forEach((offset, i) => {
            const atom = new Atom(Date.now() + Math.random() + i, offset.t, x + offset.x, y + offset.y, this);
            atoms.push(atom);
            this.atoms.push(atom);
            this.canvas.appendChild(atom.element);
        });
        
        new Molecule(molKey, atoms, this);
    }

    checkBonding(atom) {
        const nearby = this.atoms.filter(a => a !== atom && 
            !(a.molecule && a.molecule === atom.molecule) && 
            Math.sqrt(Math.pow(a.x - atom.x, 2) + Math.pow(a.y - atom.y, 2)) < 60);
        
        if (nearby.length === 0) return;

        // Cluster all involved atoms (from dragged atom/molecule and nearby ones)
        let cluster = atom.molecule ? [...atom.molecule.atoms] : [atom];
        nearby.forEach(a => {
            if (a.molecule) {
                a.molecule.atoms.forEach(ma => {
                    if (!cluster.includes(ma)) cluster.push(ma);
                });
            } else {
                if (!cluster.includes(a)) cluster.push(a);
            }
        });

        const atomCounts = {};
        cluster.forEach(a => {
            atomCounts[a.type] = (atomCounts[a.type] || 0) + 1;
        });

        // Try to match molecules, preferring larger complexes
        const molKeys = Object.keys(MOLECULES).sort((a, b) => {
            const countA = Object.values(MOLECULES[a].atoms).reduce((s, c) => s + c, 0);
            const countB = Object.values(MOLECULES[b].atoms).reduce((s, c) => s + c, 0);
            return countB - countA;
        });

        for (const molKey of molKeys) {
            const molData = MOLECULES[molKey];
            let match = true;
            for (const [type, count] of Object.entries(molData.atoms)) {
                if ((atomCounts[type] || 0) < count) {
                    match = false;
                    break;
                }
            }

            if (match) {
                const usedAtoms = [];
                const tempPool = [...cluster];
                molData.offsets.forEach(offset => {
                    const idx = tempPool.findIndex(a => a.type === offset.t);
                    if (idx !== -1) {
                        usedAtoms.push(tempPool[idx]);
                        tempPool.splice(idx, 1);
                    }
                });
                new Molecule(molKey, usedAtoms, this);
                return;
            }
        }
    }

    startVerification() {
        if (this.isVerifying) return;
        this.isVerifying = true;
        this.verifyBtn.disabled = true;
        this.verifyBtn.innerText = '검증 중...';
        
        this.atoms.forEach(a => {
            if (!a.molecule) {
                // 원자 주변에 빨간색 강조 효과 등을 줄 수도 있지만, 일단 로직만 단순화
            }
        });

        setTimeout(() => {
            const reaction = REACTIONS[this.currentReactionKey];
            const currentMoleculeCounts = {};
            this.molecules.forEach(m => {
                currentMoleculeCounts[m.type] = (currentMoleculeCounts[m.type] || 0) + 1;
            });

            const targetMoleculeCounts = {};
            reaction.products.forEach(molKey => {
                targetMoleculeCounts[molKey] = (targetMoleculeCounts[molKey] || 0) + 1;
            });

            let success = true;
            // Check if all needed products are present
            for (const [molKey, count] of Object.entries(targetMoleculeCounts)) {
                if ((currentMoleculeCounts[molKey] || 0) !== count) {
                    success = false;
                    break;
                }
            }
            // Check if any extra molecules or lone atoms exist
            if (this.atoms.some(a => !a.molecule)) success = false;
            if (this.molecules.length !== reaction.products.length) success = false;

            if (success) {
                this.showResult(true);
            } else {
                setTimeout(() => this.showResult(false), 3000);
            }
        }, 2000);
    }

    showResult(success) {
        const modal = document.getElementById('result-modal');
        const icon = document.getElementById('result-icon');
        const title = document.getElementById('result-title');
        const desc = document.getElementById('result-desc');
        
        modal.classList.remove('hidden');
        if (success) {
            icon.innerText = '✨';
            title.innerText = '완벽한 조립!';
            desc.innerText = '모든 원자가 안정적으로 조립되었습니다. 훌륭한 연구 결과입니다!';
        } else {
            icon.innerText = '⚠️';
            title.innerText = '조립 미완성';
            desc.innerText = '아직 결합되지 않은 불안정한 원자가 남아 있습니다. 모든 원자를 규칙에 맞게 결합하여 분자를 완성해 보세요!';
        }
    }

    startLoop() {
        const loop = () => {
            const rect = this.canvas.getBoundingClientRect();
            
            // 모든 원자에 대해 물리 법칙 적용 (분해 시 흩어짐 및 검증 시 이동)
            this.atoms.forEach(a => {
                if (!a.molecule && !a.isDragging) {
                    // 속도가 있을 때만 이동
                    if (Math.abs(a.vx) > 0.01 || Math.abs(a.vy) > 0.01) {
                        a.x += a.vx;
                        a.y += a.vy;
                        
                        // 마찰력 적용 (서서히 멈춤)
                        a.vx *= 0.92;
                        a.vy *= 0.92;
                        
                        // 벽 충돌 처리
                        if (a.x < 30) { a.x = 30; a.vx *= -0.5; }
                        if (a.x > rect.width - 30) { a.x = rect.width - 30; a.vx *= -0.5; }
                        if (a.y < 30) { a.y = 30; a.vy *= -0.5; }
                        if (a.y > rect.height - 30) { a.y = rect.height - 30; a.vy *= -0.5; }
                        
                        a.updateElementPosition();
                    }
                }
            });

            if (this.isVerifying) {
                // 검증 모드에서 추가적인 원자-분자 충돌 체크가 필요하다면 여기에 작성
            }
            requestAnimationFrame(loop);
        };
        requestAnimationFrame(loop);
    }
}

window.resetGame = () => {
    document.getElementById('result-modal').classList.add('hidden');
    window.game.init();
};

window.onload = () => {
    window.game = new Game();
};
