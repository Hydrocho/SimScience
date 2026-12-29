/**
 * 2D Cell Division Simulation Canvas Engine
 * Textbook Accurate Chromosome & Cell Model (교과서 염색체 및 세포 모형)
 */

class CellSimulation {
  constructor(canvasId, mode = 'mitosis') {
    this.canvas = document.getElementById(canvasId);
    this.ctx = this.canvas.getContext('2d');
    this.mode = mode; // 'mitosis' or 'meiosis'

    // Configuration state
    this.chromosomeCount = 4; // 2n = 4 (default matching textbook) or 2n = 6
    this.currentStageIndex = 0;
    this.progress = 0; // 0.0 to 1.0 within stage
    this.showLabels = true;
    this.showSpindles = true;

    // Canvas sizing & pixel ratio
    this.width = 600;
    this.height = 500;
    this.setupCanvas();

    // Hover / Inspection state
    this.hoveredEntity = null;
    this.mouseX = 0;
    this.mouseY = 0;

    // Visual theme colors (Textbook Colors)
    this.colors = {
      bg: '#fcf8f2',
      cellBg: '#fbf4ea',
      cellRimOuter: '#d2b49c',
      cellRimInner: '#e8d3c3',
      cellBorder: '#c49a79',
      cellBorderMeiosis: '#c49a79',
      nucleusBg: 'rgba(218, 165, 120, 0.15)',
      nucleusBorder: '#c29b7f',
      centrosome: '#d97706',                      // Spindle pole center
      spindle: 'rgba(180, 130, 90, 0.45)',        // Textbook warm spindle fiber lines
      paternal1: '#2563eb',  // Pair 1 Large (Royal Blue)
      maternal1: '#dc2626',  // Pair 1 Large (Bright Red)
      paternal2: '#2563eb',  // Pair 2 Small (Royal Blue)
      maternal2: '#dc2626',  // Pair 2 Small (Bright Red)
      paternal3: '#1d4ed8',  // Extra Pair (Blue)
      maternal3: '#b91c1c',  // Extra Pair (Red)
      centromere: '#ffffff',
      text: '#1e293b'
    };

    // Add mousemove listener for hover tooltips
    this.canvas.addEventListener('mousemove', (e) => this.handleMouseMove(e));
    this.canvas.addEventListener('mouseleave', () => { this.hoveredEntity = null; });
  }

  setupCanvas() {
    const rect = this.canvas.parentElement.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    this.width = rect.width || 550;
    this.height = 480;

    this.canvas.width = this.width * dpr;
    this.canvas.height = this.height * dpr;
    this.canvas.style.width = `${this.width}px`;
    this.canvas.style.height = `${this.height}px`;

    this.ctx.scale(dpr, dpr);
  }

  setStageIndex(index, progress = 0) {
    this.currentStageIndex = index;
    this.progress = Math.max(0, Math.min(1, progress));
  }

  setChromosomeCount(count) {
    this.chromosomeCount = count;
  }

  smoothStep(value) {
    return value * value * (3 - 2 * value);
  }

  lerp(start, end, amount) {
    return start + (end - start) * amount;
  }

  handleMouseMove(e) {
    const rect = this.canvas.getBoundingClientRect();
    this.mouseX = e.clientX - rect.left;
    this.mouseY = e.clientY - rect.top;
  }

  /**
   * Main Render Loop
   */
  render() {
    this.ctx.clearRect(0, 0, this.width, this.height);

    // Render background
    this.renderBackground();

    if (this.mode === 'mitosis') {
      this.renderMitosis();
    } else {
      this.renderMeiosis();
    }

    // Render hover tooltip on canvas if any entity hovered
    if (this.hoveredEntity && this.showLabels) {
      this.renderTooltipOnCanvas(this.hoveredEntity, this.mouseX, this.mouseY);
    }
  }

  renderBackground() {
    const grad = this.ctx.createRadialGradient(
      this.width / 2, this.height / 2, 50,
      this.width / 2, this.height / 2, this.width / 2
    );
    grad.addColorStop(0, 'rgba(253, 248, 242, 1)');
    grad.addColorStop(1, 'rgba(245, 236, 224, 0.5)');
    this.ctx.fillStyle = grad;
    this.ctx.fillRect(0, 0, this.width, this.height);
  }

  /**
   * MITOSIS RENDERER (Textbook Alignment & Animation)
   */
  renderMitosis() {
    const stageIdx = this.currentStageIndex;
    const t = this.progress;
    const cx = this.width / 2;
    const cy = this.height / 2;

    let cellRadiusX = 185;
    let cellRadiusY = 175;
    let cleavagePinch = 0;
    let cell1CY = cy;
    let cell2CY = cy;

    if (stageIdx === 4) { // Telophase
      cleavagePinch = 0.45 * t;
      cellRadiusY = 175 + 30 * t;
    } else if (stageIdx === 5) { // Cytokinesis
      cleavagePinch = 0.45 + 0.53 * t;
      cellRadiusY = 205;
      if (t > 0.8) {
        cell1CY = cy - 105 * ((t - 0.8) / 0.2);
        cell2CY = cy + 105 * ((t - 0.8) / 0.2);
      }
    }

    // Draw Double-Layer Textbook Cell Membrane
    this.drawTextbookCellMembrane(cx, cy, cellRadiusX, cellRadiusY, cleavagePinch);

    // Nuclear Envelope state
    let nucOpacity = 1.0;
    if (stageIdx === 1) nucOpacity = 1.0 - t;
    else if (stageIdx >= 2 && stageIdx <= 3) nucOpacity = 0;
    else if (stageIdx === 4) nucOpacity = t;
    else if (stageIdx === 5) nucOpacity = 1.0;

    if (nucOpacity > 0) {
      if (stageIdx <= 3) {
        this.drawNuclearEnvelope(cx, cy, 105, nucOpacity, stageIdx === 0);
      } else if (stageIdx === 4 || stageIdx === 5) {
        const sep = stageIdx === 4 ? 55 + 45 * t : 100;
        this.drawNuclearEnvelope(cx, cy - sep, 65, nucOpacity);
        this.drawNuclearEnvelope(cx, cy + sep, 65, nucOpacity);
      }
    }

    // Spindle Poles (Top & Bottom poles as in textbook!)
    const poleTop = { x: cx, y: cy - 145 };
    const poleBottom = { x: cx, y: cy + 145 };

    if (this.showSpindles && stageIdx >= 1 && stageIdx <= 4) {
      if (stageIdx === 1) {
        this.drawGrowingProphaseSpindles(cx, cy, t, poleTop, poleBottom);
      } else if (stageIdx === 2) {
        this.drawMetaphaseSpindleAttachments(poleTop, poleBottom, this.getMitosisMetaphaseTargets(cx, cy, this.chromosomeCount, t));
      } else {
        this.drawSpindleFibers(cx, cy, cellRadiusX, cellRadiusY, stageIdx, t, poleTop, poleBottom, this.chromosomeCount);
      }
    }

    // Render Chromosomes for Mitosis
    this.renderMitosisChromosomes(cx, cy, stageIdx, t, poleTop, poleBottom);
  }

  renderMitosisChromosomes(cx, cy, stageIdx, t, poleTop, poleBottom) {
    if (stageIdx === 0) {
      this.drawInterphaseChromatin(cx, cy, 86);
      return;
    }

    // Textbook 2n=4 chromosomes:
    // 1 Red Large, 1 Blue Large, 1 Red Small, 1 Blue Small
    const baseChromos = [
      { size: 48, color: this.colors.maternal1, label: '모계 1 (대)' },
      { size: 48, color: this.colors.paternal1, label: '부계 1 (대)' },
      { size: 32, color: this.colors.maternal2, label: '모계 2 (소)' },
      { size: 32, color: this.colors.paternal2, label: '부계 2 (소)' }
    ];

    if (this.chromosomeCount === 6) {
      baseChromos.push(
        { size: 22, color: this.colors.maternal3, label: '모계 3 (극소)' },
        { size: 22, color: this.colors.paternal3, label: '부계 3 (극소)' }
      );
    }

    // Metaphase horizontal spacing along equatorial plate (y = cy)
    const totalChrom = baseChromos.length;
    const spacing = 75;
    const metaphaseTargets = stageIdx === 2
      ? this.getMitosisMetaphaseTargets(cx, cy, totalChrom, t)
      : null;

    baseChromos.forEach((ch, idx) => {
      let posX = cx;
      let posY = cy;
      let angle = 0;
      let isSeparated = false;
      let sepDistY = 0; // Vertical separation towards top & bottom poles
      let condensation = 1.0;
      let drawSize = ch.size;

      const horizOffset = (idx - (totalChrom - 1) / 2) * spacing;

      if (stageIdx === 1) { // Prophase: Condensing X shapes scattered in fading nucleus
        condensation = 1.0;
        drawSize = ch.size * (0.72 + 0.28 * t);
        posX = cx + Math.cos(idx * 1.6 + 0.5) * (50 - 10 * t) + horizOffset * 0.3 * t;
        posY = cy + Math.sin(idx * 1.6 + 0.5) * (40 - 10 * t);
        angle = (idx % 2 === 0 ? 0.3 : -0.3) * (1 - t);
      } else if (stageIdx === 2) { // Metaphase: Aligned along horizontal equatorial plate (y = cy)
        condensation = 1.0;
        const alignment = this.smoothStep(t);
        posX = metaphaseTargets[idx].x;
        posY = metaphaseTargets[idx].y;
        angle = Math.PI / 2 * alignment;
      } else if (stageIdx === 3) { // Anaphase: Split V-chromatids moving UP and DOWN to poles
        condensation = 1.0;
        isSeparated = true;
        posX = cx + horizOffset;
        posY = cy;
        sepDistY = 25 + 75 * t;
      } else if (stageIdx === 4) { // Telophase: Reaching top and bottom poles, uncoiling
        condensation = 1.0 - 0.7 * t;
        isSeparated = true;
        sepDistY = 100 + 15 * t;
        posX = cx + horizOffset * 0.6;
        posY = cy;
      } else if (stageIdx === 5) { // Cytokinesis: Chromatin uncoiled in 2 daughter cells
        condensation = 0.2;
        isSeparated = true;
        sepDistY = 110;
        posX = cx + horizOffset * 0.5;
        posY = cy;
      }

      // Draw Chromosome / Chromatids
      if (condensation < 0.3) {
        if (stageIdx === 5) {
          // Daughter cell top & bottom chromatin
          this.drawChromatinMesh(posX, cy - sepDistY, ch.size, ch.color);
          this.drawChromatinMesh(posX, cy + sepDistY, ch.size, ch.color);
        } else {
          this.drawChromatinMesh(posX, posY, ch.size, ch.color);
        }
      } else if (!isSeparated) {
        // X-shaped chromosome
        this.drawXChromosome(posX, posY, drawSize, angle, ch.color);
      } else {
        // V-shaped separated chromatids (pointing UP to top pole, pointing DOWN to bottom pole)
        this.drawSingleChromatid(posX, cy - sepDistY, ch.size, 0, ch.color, 'up');
        this.drawSingleChromatid(posX, cy + sepDistY, ch.size, 0, ch.color, 'down');
      }
    });
  }

  /**
   * MEIOSIS RENDERER (Textbook Alignment)
   */
  renderMeiosis() {
    const stageIdx = this.currentStageIndex;
    const t = this.progress;
    const cx = this.width / 2;
    const cy = this.height / 2;

    if (stageIdx <= 4) {
      let cleavagePinch = 0;
      let cellRadiusX = 185;
      let cellRadiusY = 175;

      if (stageIdx === 4) cleavagePinch = 0.45 * t;

      this.drawTextbookCellMembrane(cx, cy, cellRadiusX, cellRadiusY, cleavagePinch);

      let nucOpacity = 1.0;
      if (stageIdx === 1) nucOpacity = 1.0 - t;
      else if (stageIdx >= 2 && stageIdx <= 3) nucOpacity = 0;
      else if (stageIdx === 4) nucOpacity = t;

      if (nucOpacity > 0) {
        if (stageIdx <= 3) {
          this.drawNuclearEnvelope(cx, cy, 105, nucOpacity, stageIdx === 0);
        } else {
          this.drawNuclearEnvelope(cx, cy - 70, 58, nucOpacity);
          this.drawNuclearEnvelope(cx, cy + 70, 58, nucOpacity);
        }
      }

      const poleTop = { x: cx, y: cy - 145 };
      const poleBottom = { x: cx, y: cy + 145 };

      if (this.showSpindles && stageIdx >= 1 && stageIdx <= 3) {
        if (stageIdx === 1) {
          this.drawGrowingProphaseSpindles(cx, cy, t, poleTop, poleBottom);
        } else if (stageIdx === 2) {
          this.drawMetaphaseSpindleAttachments(poleTop, poleBottom, this.getMeiosisIMetaphaseTargets(cx, cy, t));
        } else {
          this.drawSpindleFibers(cx, cy, cellRadiusX, cellRadiusY, stageIdx, t, poleTop, poleBottom, 4);
        }
      }

      this.renderMeiosisChromosomesStage1(cx, cy, stageIdx, t);

    } else {
      // Meiosis II: 2 stacked cells dividing into 4 cells
      const cell1Y = cy - 110;
      const cell2Y = cy + 110;
      const cellRadiusX = 160;
      const cellRadiusY = 95;

      let cleavagePinch = 0;
      if (stageIdx === 8) cleavagePinch = 0.45 * t;

      const showFourDaughterCells = stageIdx === 8 && t > 0.62;
      if (showFourDaughterCells) {
        // The end of meiosis II is four distinct haploid daughter cells, not two pinched cells.
        const daughterRadiusX = 58;
        const daughterRadiusY = 52;
        this.drawTextbookCellMembrane(cx - 70, cell1Y, daughterRadiusX, daughterRadiusY, 0);
        this.drawTextbookCellMembrane(cx + 70, cell1Y, daughterRadiusX, daughterRadiusY, 0);
        this.drawTextbookCellMembrane(cx - 70, cell2Y, daughterRadiusX, daughterRadiusY, 0);
        this.drawTextbookCellMembrane(cx + 70, cell2Y, daughterRadiusX, daughterRadiusY, 0);
      } else {
        this.drawTextbookCellMembrane(cx, cell1Y, cellRadiusX, cellRadiusY, cleavagePinch);
        this.drawTextbookCellMembrane(cx, cell2Y, cellRadiusX, cellRadiusY, cleavagePinch);
      }

      let nucOpacity = 0;
      if (stageIdx === 5) nucOpacity = 1.0 - t;
      else if (stageIdx === 8) nucOpacity = t;

      if (nucOpacity > 0) {
        if (stageIdx === 8) {
          // 4 nuclei
          this.drawNuclearEnvelope(cx - 70, cell1Y, 40, nucOpacity);
          this.drawNuclearEnvelope(cx + 70, cell1Y, 40, nucOpacity);
          this.drawNuclearEnvelope(cx - 70, cell2Y, 40, nucOpacity);
          this.drawNuclearEnvelope(cx + 70, cell2Y, 40, nucOpacity);
        } else {
          this.drawNuclearEnvelope(cx, cell1Y, 45, nucOpacity);
          this.drawNuclearEnvelope(cx, cell2Y, 45, nucOpacity);
        }
      }

      if (this.showSpindles && stageIdx >= 5 && stageIdx <= 7) {
        const topPole = { x: cx, y: cell1Y - 67 };
        const bottomPole = { x: cx, y: cell1Y + 67 };
        this.drawSpindleFibers(cx, cell1Y, cellRadiusX, cellRadiusY, stageIdx - 5, t, topPole, bottomPole, 2);
        this.drawSpindleFibers(cx, cell2Y, cellRadiusX, cellRadiusY, stageIdx - 5, t,
          { x: cx, y: cell2Y - 67 }, { x: cx, y: cell2Y + 67 }, 2);
      }

      this.renderMeiosisChromosomesStage2(cx, cell1Y, cell2Y, stageIdx, t);
    }
  }

  /**
   * MEIOSIS I CHROMOSOMES
   */
  renderMeiosisChromosomesStage1(cx, cy, stageIdx, t) {
    const pair1Size = 48; // Large Pair
    const pair2Size = 32; // Small Pair

    let p1X = cx - 22, p1Y = cy - 35; // Large Red
    let m1X = cx + 22, m1Y = cy - 35; // Large Blue
    let p2X = cx - 22, p2Y = cy + 35; // Small Red
    let m2X = cx + 22, m2Y = cy + 35; // Small Blue

    let isHomoSeparated = false;
    let homoSepDistY = 0;
    let chromosomeAngle = 0;

    if (stageIdx === 0) {
      p1X = cx - 35; p1Y = cy - 25;
      m1X = cx + 35; m1Y = cy - 25;
      p2X = cx - 25; p2Y = cy + 35;
      m2X = cx + 25; m2Y = cy + 35;
    } else if (stageIdx === 1) { // Prophase I: Tetrad (2가 염색체) Formation
      p1X = cx - 45; m1X = cx - 25; p1Y = cy - 34; m1Y = cy - 34;
      p2X = cx + 22; m2X = cx + 38; p2Y = cy + 34; m2Y = cy + 34;
    } else if (stageIdx === 2) { // Metaphase I: homologous pairs line up at the equator
      p1X = cx - 38; m1X = cx - 38; p1Y = cy - 22; m1Y = cy + 22;
      p2X = cx + 38; m2X = cx + 38; p2Y = cy - 16; m2Y = cy + 16;
      chromosomeAngle = Math.PI / 2; // Horizontal tetrads, ready to separate toward opposite poles.
    } else if (stageIdx === 3) { // Anaphase I: Homologous Chromosomes separate to TOP and BOTTOM poles!
      isHomoSeparated = true;
      homoSepDistY = 20 + 65 * t;
      p1X = cx - 38; m1X = cx - 38; p1Y = cy - homoSepDistY; m1Y = cy + homoSepDistY;
      p2X = cx + 38; m2X = cx + 38; p2Y = cy - homoSepDistY; m2Y = cy + homoSepDistY;
    } else if (stageIdx === 4) { // Telophase I: 2 daughter nuclei formed
      isHomoSeparated = true;
      homoSepDistY = 75;
      p1X = cx - 30; m1X = cx + 30; p1Y = cy - homoSepDistY; m1Y = cy + homoSepDistY;
      p2X = cx + 30; m2X = cx - 30; p2Y = cy - homoSepDistY; m2Y = cy + homoSepDistY;
    }

    if (stageIdx === 0) {
      this.drawInterphaseChromatin(cx, cy, 86);
    } else {
      this.drawXChromosome(p1X, p1Y, pair1Size, chromosomeAngle, this.colors.maternal1);
      this.drawXChromosome(m1X, m1Y, pair1Size, chromosomeAngle, this.colors.paternal1);
      this.drawXChromosome(p2X, p2Y, pair2Size, chromosomeAngle, this.colors.maternal2);
      this.drawXChromosome(m2X, m2Y, pair2Size, chromosomeAngle, this.colors.paternal2);
    }
  }

  /**
   * MEIOSIS II CHROMOSOMES
   */
  renderMeiosisChromosomesStage2(cx, c1Y, c2Y, stageIdx, t) {
    const pair1Size = 42;
    const pair2Size = 28;

    let isSplit = false;
    let splitDistX = 0;

    let ch1X = cx - 35, ch2X = cx + 35;

    if (stageIdx === 6) { // Metaphase II: single line in each cell
      ch1X = cx - 35; ch2X = cx + 35;
    } else if (stageIdx === 7) { // Anaphase II: chromatids split LEFT and RIGHT
      isSplit = true;
      splitDistX = 20 + 50 * t;
    } else if (stageIdx === 8) { // Telophase II / Cytokinesis II: 4 cells
      isSplit = true;
      splitDistX = 70;
    }

    if (stageIdx === 8) {
      // Every final daughter cell contains one large and one small chromosome (n = 2).
      const topLeft = cx - splitDistX;
      const topRight = cx + splitDistX;
      this.drawChromatinMesh(topLeft - 14, c1Y, pair1Size, this.colors.maternal1);
      this.drawChromatinMesh(topLeft + 15, c1Y, pair2Size, this.colors.paternal2);
      this.drawChromatinMesh(topRight - 14, c1Y, pair1Size, this.colors.maternal1);
      this.drawChromatinMesh(topRight + 15, c1Y, pair2Size, this.colors.paternal2);
      this.drawChromatinMesh(topLeft - 14, c2Y, pair1Size, this.colors.paternal1);
      this.drawChromatinMesh(topLeft + 15, c2Y, pair2Size, this.colors.maternal2);
      this.drawChromatinMesh(topRight - 14, c2Y, pair1Size, this.colors.paternal1);
      this.drawChromatinMesh(topRight + 15, c2Y, pair2Size, this.colors.maternal2);
      return;
    }

    if (!isSplit) {
      // Cell 1 Top
      this.drawXChromosome(ch1X, c1Y, pair1Size, 0, this.colors.maternal1);
      this.drawXChromosome(ch2X, c1Y, pair2Size, 0, this.colors.paternal2);

      // Cell 2 Bottom
      this.drawXChromosome(ch1X, c2Y, pair1Size, 0, this.colors.paternal1);
      this.drawXChromosome(ch2X, c2Y, pair2Size, 0, this.colors.maternal2);
    } else {
      // Sister chromatids separate toward the two poles in each cell.
      const upper = 20 + splitDistX * 0.55;
      [c1Y, c2Y].forEach((cellY) => {
        this.drawSingleChromatid(cx - 28, cellY - upper, pair1Size, 0, this.colors.maternal1, 'up');
        this.drawSingleChromatid(cx - 28, cellY + upper, pair1Size, 0, this.colors.paternal1, 'down');
        this.drawSingleChromatid(cx + 28, cellY - upper, pair2Size, 0, this.colors.paternal2, 'up');
        this.drawSingleChromatid(cx + 28, cellY + upper, pair2Size, 0, this.colors.maternal2, 'down');
      });
    }
  }

  // --- PRIMITIVE DRAWING UTILITIES matching Textbook Diagram ---

  drawTextbookCellMembrane(cx, cy, rx, ry, pinchRatio) {
    this.ctx.save();

    // Outer double rim contour (peach/beige 3D gradient rim like textbook)
    const drawPath = (rX, rY, pinch) => {
      this.ctx.beginPath();
      if (pinch <= 0.05) {
        this.ctx.ellipse(cx, cy, rX, rY, 0, 0, Math.PI * 2);
      } else {
        const pinchX = rX * (1 - pinch);
        this.ctx.moveTo(cx, cy - rY);
        this.ctx.bezierCurveTo(cx - rX, cy - rY, cx - pinchX, cy - 10, cx - pinchX, cy);
        this.ctx.bezierCurveTo(cx - pinchX, cy + 10, cx - rX, cy + rY, cx, cy + rY);
        this.ctx.bezierCurveTo(cx + rX, cy + rY, cx + pinchX, cy + 10, cx + pinchX, cy);
        this.ctx.bezierCurveTo(cx + pinchX, cy - 10, cx + rX, cy - rY, cx, cy - rY);
      }
    };

    // Layer 1: Thick Outer Beige Rim
    drawPath(rx, ry, pinchRatio);
    this.ctx.fillStyle = this.colors.cellRimOuter;
    this.ctx.fill();
    this.ctx.strokeStyle = this.colors.cellBorder;
    this.ctx.lineWidth = 4;
    this.ctx.stroke();

    // Layer 2: Inner Peach Contour
    drawPath(rx - 8, ry - 8, pinchRatio);
    this.ctx.fillStyle = this.colors.cellRimInner;
    this.ctx.fill();
    this.ctx.strokeStyle = '#e2c5b0';
    this.ctx.lineWidth = 2;
    this.ctx.stroke();

    // Layer 3: Cell Cytoplasm Center
    drawPath(rx - 16, ry - 16, pinchRatio);
    this.ctx.fillStyle = this.colors.cellBg;
    this.ctx.fill();

    this.ctx.restore();
  }

  drawNuclearEnvelope(cx, cy, radius, opacity, solid = false) {
    this.ctx.save();
    this.ctx.globalAlpha = opacity;

    // Nuclear membrane circle
    this.ctx.beginPath();
    this.ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    this.ctx.fillStyle = this.colors.nucleusBg;
    this.ctx.fill();
    this.ctx.strokeStyle = this.colors.nucleusBorder;
    this.ctx.lineWidth = 2;
    this.ctx.setLineDash(solid ? [] : [5, 3]);
    this.ctx.stroke();

    this.ctx.restore();
  }

  getMitosisMetaphaseTargets(cx, cy, chromosomeCount, t) {
    const spacing = 75;
    const alignment = this.smoothStep(t);

    return Array.from({ length: chromosomeCount }, (_, idx) => {
      const horizOffset = (idx - (chromosomeCount - 1) / 2) * spacing;
      const prophaseX = cx + Math.cos(idx * 1.6 + 0.5) * 40 + horizOffset * 0.3;
      const prophaseY = cy + Math.sin(idx * 1.6 + 0.5) * 30;
      return {
        x: this.lerp(prophaseX, cx + horizOffset, alignment),
        y: this.lerp(prophaseY, cy, alignment)
      };
    });
  }

  getMeiosisIMetaphaseTargets(cx, cy, t) {
    const alignment = this.smoothStep(t);
    return [
      { x: this.lerp(cx - 45, cx - 46, alignment), y: this.lerp(cy - 34, cy, alignment) },
      { x: this.lerp(cx - 25, cx - 16, alignment), y: this.lerp(cy - 34, cy, alignment) },
      { x: this.lerp(cx + 22, cx + 16, alignment), y: this.lerp(cy + 34, cy, alignment) },
      { x: this.lerp(cx + 38, cx + 46, alignment), y: this.lerp(cy + 34, cy, alignment) }
    ];
  }

  drawMetaphaseSpindleAttachments(poleTop, poleBottom, targets) {
    this.ctx.save();
    this.ctx.strokeStyle = this.colors.spindle;
    this.ctx.lineWidth = 1.5;
    const kinetochoreOffset = 5;

    targets.forEach((target) => {
      this.ctx.beginPath();
      this.ctx.moveTo(poleTop.x, poleTop.y);
      this.ctx.lineTo(target.x - kinetochoreOffset, target.y);
      this.ctx.stroke();

      this.ctx.beginPath();
      this.ctx.moveTo(poleBottom.x, poleBottom.y);
      this.ctx.lineTo(target.x + kinetochoreOffset, target.y);
      this.ctx.stroke();
    });

    this.drawCentrosome(poleTop.x, poleTop.y);
    this.drawCentrosome(poleBottom.x, poleBottom.y);
    this.ctx.restore();
  }

  drawSpindleFibers(cx, cy, rx, ry, stageIdx, t, poleTop, poleBottom, chromosomeCount) {
    this.ctx.save();
    const targets = Array.from({ length: chromosomeCount }, (_, index) =>
      cx + (index - (chromosomeCount - 1) / 2) * Math.min(58, rx * 0.34)
    );
    const separation = stageIdx === 2 ? 34 + 52 * t : 0;

    // Polar fibers outline the spindle; kinetochore fibers connect each centromere to a pole.
    this.ctx.strokeStyle = 'rgba(180, 130, 90, 0.28)';
    this.ctx.lineWidth = 1.1;
    [-1, 1].forEach((side) => {
      this.ctx.beginPath();
      this.ctx.moveTo(poleTop.x, poleTop.y);
      this.ctx.quadraticCurveTo(cx + side * rx * 0.78, cy, poleBottom.x, poleBottom.y);
      this.ctx.stroke();
    });

    this.ctx.strokeStyle = this.colors.spindle;
    this.ctx.lineWidth = 1.45;
    targets.forEach((targetX) => {
      const topTargetY = stageIdx === 2 ? cy - separation : cy;
      const bottomTargetY = stageIdx === 2 ? cy + separation : cy;
      this.ctx.beginPath();
      this.ctx.moveTo(poleTop.x, poleTop.y);
      this.ctx.lineTo(targetX, topTargetY);
      this.ctx.stroke();
      this.ctx.beginPath();
      this.ctx.moveTo(poleBottom.x, poleBottom.y);
      this.ctx.lineTo(targetX, bottomTargetY);
      this.ctx.stroke();
    });

    [poleTop, poleBottom].forEach((pole) => this.drawCentrosome(pole.x, pole.y));

    this.ctx.restore();
  }

  drawGrowingProphaseSpindles(cx, cy, t, poleTop, poleBottom) {
    this.ctx.save();
    this.ctx.strokeStyle = 'rgba(180, 130, 90, 0.38)';
    this.ctx.lineWidth = 1.35;

    // In prophase, microtubules radiate from each pole but have not attached to chromosomes.
    const reach = 22 + 72 * t;
    for (let i = -2; i <= 2; i++) {
      const spread = i * 0.42;
      this.ctx.beginPath();
      this.ctx.moveTo(poleTop.x, poleTop.y);
      this.ctx.lineTo(poleTop.x + spread * reach, poleTop.y + reach);
      this.ctx.stroke();
      this.ctx.beginPath();
      this.ctx.moveTo(poleBottom.x, poleBottom.y);
      this.ctx.lineTo(poleBottom.x + spread * reach, poleBottom.y - reach);
      this.ctx.stroke();
    }

    this.drawCentrosome(poleTop.x, poleTop.y);
    this.drawCentrosome(poleBottom.x, poleBottom.y);
    this.ctx.restore();
  }

  drawCentrosome(x, y) {
    this.ctx.save();
    this.ctx.translate(x, y);
    this.ctx.strokeStyle = this.colors.centrosome;
    this.ctx.fillStyle = '#fbbf24';
    this.ctx.lineWidth = 1.4;
    for (let angle = 0; angle < Math.PI * 2; angle += Math.PI / 4) {
      this.ctx.beginPath();
      this.ctx.moveTo(0, 0);
      this.ctx.lineTo(Math.cos(angle) * 9, Math.sin(angle) * 9);
      this.ctx.stroke();
    }
    this.ctx.beginPath();
    this.ctx.arc(0, 0, 3.5, 0, Math.PI * 2);
    this.ctx.fill();
    this.ctx.restore();
  }

  drawChromatinMesh(cx, cy, size, color) {
    this.ctx.save();
    this.ctx.strokeStyle = color;
    this.ctx.globalAlpha = 0.7;
    this.ctx.lineWidth = 1.8;

    // A broad, tangled mesh makes chromatin read as loose threads rather than tiny symbols.
    for (let strand = 0; strand < 5; strand++) {
      const offset = (strand - 2) * 3.5;
      this.ctx.beginPath();
      for (let point = 0; point <= 16; point++) {
        const theta = point * Math.PI / 4 + strand * 0.6;
        const radius = size * (0.34 + 0.12 * Math.sin(point * 1.7 + strand));
        const x = cx + Math.cos(theta) * radius + offset;
        const y = cy + Math.sin(theta * 1.35) * radius * 0.72;
        if (point === 0) this.ctx.moveTo(x, y);
        else this.ctx.lineTo(x, y);
      }
      this.ctx.stroke();
    }
    this.ctx.restore();
  }

  drawInterphaseChromatin(cx, cy, radius) {
    this.ctx.save();
    this.ctx.lineCap = 'round';
    this.ctx.lineWidth = 1.8;
    this.ctx.globalAlpha = 0.68;

    const strands = [
      [this.colors.maternal1, -58, -28, -14, -62, 45, -44, 61, -8],
      [this.colors.paternal1, -68, 12, -40, -40, 18, -48, 70, -18],
      [this.colors.maternal1, -58, 38, -15, 5, 30, 61, 66, 24],
      [this.colors.paternal1, -30, 64, -54, 18, 10, -12, 55, 45],
      [this.colors.maternal1, -70, -4, -28, 30, 22, -5, 58, 35],
      [this.colors.paternal1, -38, -55, -4, -10, -42, 35, 22, 64],
      [this.colors.maternal2, -14, -68, 35, -42, -42, -6, -8, 51],
      [this.colors.paternal2, 66, 10, 23, 39, -19, -36, -62, -16]
    ];

    strands.forEach(([color, sx, sy, cp1x, cp1y, cp2x, cp2y, ex, ey]) => {
      this.ctx.strokeStyle = color;
      this.ctx.beginPath();
      this.ctx.moveTo(cx + sx, cy + sy);
      this.ctx.bezierCurveTo(cx + cp1x, cy + cp1y, cx + cp2x, cy + cp2y, cx + ex, cy + ey);
      this.ctx.stroke();
    });

    this.ctx.restore();
  }

  drawXChromosome(x, y, length, angle, color) {
    this.ctx.save();
    this.ctx.translate(x, y);
    this.ctx.rotate(angle);

    this.ctx.lineWidth = 7.5;
    this.ctx.lineCap = 'round';
    this.ctx.strokeStyle = color;

    const h = length / 2;
    const w = Math.max(5, length * 0.19);

    // Straight sister chromatids form the textbook X shape.
    this.ctx.beginPath();
    this.ctx.moveTo(-w, -h);
    this.ctx.lineTo(w, h);
    this.ctx.stroke();

    this.ctx.beginPath();
    this.ctx.moveTo(w, -h);
    this.ctx.lineTo(-w, h);
    this.ctx.stroke();

    // Centromere dot
    this.ctx.beginPath();
    this.ctx.arc(0, 0, 3.5, 0, Math.PI * 2);
    this.ctx.fillStyle = '#ffffff';
    this.ctx.fill();
    this.ctx.strokeStyle = '#475569';
    this.ctx.lineWidth = 1;
    this.ctx.stroke();

    this.ctx.restore();
  }

  drawSingleChromatid(x, y, length, angle, color, direction = 'up', tipColor = null) {
    this.ctx.save();
    this.ctx.translate(x, y);
    this.ctx.rotate(angle);

    this.ctx.lineWidth = 7.5;
    this.ctx.lineCap = 'round';
    this.ctx.strokeStyle = color;

    const h = length / 2;
    // V-shape arms pointing UP or DOWN or LEFT or RIGHT as in textbook diagrams!
    const bendX = direction === 'left' ? -8 : direction === 'right' ? 8 : 0;
    const bendY = direction === 'up' ? -8 : direction === 'down' ? 8 : 0;

    this.ctx.beginPath();
    if (direction === 'up' || direction === 'down') {
      const armW = 9;
      const tipY = direction === 'up' ? h : -h;
      this.ctx.moveTo(-armW, tipY);
      this.ctx.lineTo(0, 0);
      this.ctx.lineTo(armW, tipY);
    } else {
      this.ctx.moveTo(bendX, -h);
      this.ctx.quadraticCurveTo(0, 0, bendX, h);
    }
    this.ctx.stroke();

    if (tipColor && (direction === 'up' || direction === 'down')) {
      const armW = 9;
      const tipY = direction === 'up' ? h : -h;
      this.ctx.strokeStyle = tipColor;
      this.ctx.beginPath();
      this.ctx.moveTo(armW * 0.6, tipY * 0.6);
      this.ctx.lineTo(armW, tipY);
      this.ctx.stroke();
    }

    // Centromere
    this.ctx.beginPath();
    this.ctx.arc(0, 0, 3.5, 0, Math.PI * 2);
    this.ctx.fillStyle = '#ffffff';
    this.ctx.fill();
    this.ctx.strokeStyle = '#475569';
    this.ctx.lineWidth = 1;
    this.ctx.stroke();

    this.ctx.restore();
  }

  drawBadge(x, y, text, color) {
    this.ctx.save();
    this.ctx.font = 'bold 12px sans-serif';
    const textWidth = this.ctx.measureText(text).width;

    this.ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
    this.ctx.strokeStyle = color;
    this.ctx.lineWidth = 1.5;
    this.ctx.roundRect(x - textWidth / 2 - 10, y - 14, textWidth + 20, 26, 12);
    this.ctx.fill();
    this.ctx.stroke();

    this.ctx.fillStyle = color;
    this.ctx.textAlign = 'center';
    this.ctx.textBaseline = 'middle';
    this.ctx.fillText(text, x, y);
    this.ctx.restore();
  }

  renderTooltipOnCanvas(text, x, y) {
    this.ctx.save();
    this.ctx.font = '12px Inter, sans-serif';
    const width = this.ctx.measureText(text).width + 16;

    this.ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
    this.ctx.strokeStyle = 'rgba(2, 132, 199, 0.5)';
    this.ctx.lineWidth = 1;
    this.ctx.roundRect(x + 12, y - 10, width, 24, 6);
    this.ctx.fill();
    this.ctx.stroke();

    this.ctx.fillStyle = '#0f172a';
    this.ctx.fillText(text, x + 20, y + 6);
    this.ctx.restore();
  }
}
