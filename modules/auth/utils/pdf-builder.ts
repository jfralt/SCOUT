import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";

interface RgbImageAsset {
  width: number;
  height: number;
  compressedRgb: Buffer;
}

let cachedLogoAsset: RgbImageAsset | null | undefined;

function paethPredictor(a: number, b: number, c: number): number {
  const p = a + b - c;
  const pa = Math.abs(p - a);
  const pb = Math.abs(p - b);
  const pc = Math.abs(p - c);
  if (pa <= pb && pa <= pc) return a;
  if (pb <= pc) return b;
  return c;
}

function loadScoutLogoAsset(): RgbImageAsset | null {
  if (cachedLogoAsset !== undefined) return cachedLogoAsset;

  try {
    const logoPath = path.join(process.cwd(), "public", "logo.png");
    const buf = fs.readFileSync(logoPath);
    if (buf.subarray(0, 8).toString("hex") !== "89504e470d0a1a0a") {
      cachedLogoAsset = null;
      return null;
    }

    let offset = 8;
    let srcW = 0;
    let srcH = 0;
    let bitDepth = 8;
    let colorType = 6;
    const idatChunks: Buffer[] = [];

    while (offset + 12 <= buf.length) {
      const length = buf.readUInt32BE(offset);
      const chunkType = buf.subarray(offset + 4, offset + 8).toString("ascii");
      const dataStart = offset + 8;
      const dataEnd = dataStart + length;
      if (dataEnd > buf.length) break;

      if (chunkType === "IHDR") {
        srcW = buf.readUInt32BE(dataStart);
        srcH = buf.readUInt32BE(dataStart + 4);
        bitDepth = buf[dataStart + 8];
        colorType = buf[dataStart + 9];
      } else if (chunkType === "IDAT") {
        idatChunks.push(buf.subarray(dataStart, dataEnd));
      } else if (chunkType === "IEND") {
        break;
      }
      offset = dataEnd + 4;
    }

    if (!srcW || !srcH || bitDepth !== 8 || (colorType !== 6 && colorType !== 2)) {
      cachedLogoAsset = null;
      return null;
    }

    const bpp = colorType === 6 ? 4 : 3;
    const stride = srcW * bpp;
    const raw = zlib.inflateSync(Buffer.concat(idatChunks));
    const decoded = Buffer.alloc(srcH * stride);

    for (let y = 0; y < srcH; y++) {
      const filterType = raw[y * (stride + 1)];
      const rowIn = y * (stride + 1) + 1;
      const rowOut = y * stride;

      for (let x = 0; x < stride; x++) {
        const val = raw[rowIn + x];
        const left = x >= bpp ? decoded[rowOut + x - bpp] : 0;
        const up = y > 0 ? decoded[(y - 1) * stride + x] : 0;
        const upLeft = y > 0 && x >= bpp ? decoded[(y - 1) * stride + x - bpp] : 0;

        let recon = val;
        if (filterType === 1) recon = (val + left) & 0xff;
        else if (filterType === 2) recon = (val + up) & 0xff;
        else if (filterType === 3) recon = (val + ((left + up) >> 1)) & 0xff;
        else if (filterType === 4) recon = (val + paethPredictor(left, up, upLeft)) & 0xff;

        decoded[rowOut + x] = recon;
      }
    }

    // Potong area transparan kosong di tepi agar logo tampil tajam & proporsional di header PDF
    let minX = srcW;
    let minY = srcH;
    let maxX = 0;
    let maxY = 0;
    for (let y = 0; y < srcH; y++) {
      for (let x = 0; x < srcW; x++) {
        const idx = (y * srcW + x) * bpp;
        const alpha = bpp === 4 ? decoded[idx + 3] : 255;
        if (alpha > 12) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }
    if (minX >= maxX || minY >= maxY) {
      minX = 0;
      minY = 0;
      maxX = srcW - 1;
      maxY = srcH - 1;
    }

    const cropW = maxX - minX + 1;
    const cropH = maxY - minY + 1;
    const dstW = 240;
    const dstH = Math.max(40, Math.round((cropH / cropW) * dstW));
    const rgb = Buffer.alloc(dstW * dstH * 3);

    for (let dy = 0; dy < dstH; dy++) {
      const sy = Math.min(srcH - 1, minY + Math.floor((dy / dstH) * cropH));
      for (let dx = 0; dx < dstW; dx++) {
        const sx = Math.min(srcW - 1, minX + Math.floor((dx / dstW) * cropW));
        const sIdx = (sy * srcW + sx) * bpp;
        const dIdx = (dy * dstW + dx) * 3;
        const a = bpp === 4 ? decoded[sIdx + 3] / 255 : 1;
        rgb[dIdx] = Math.round(decoded[sIdx] * a + 255 * (1 - a));
        rgb[dIdx + 1] = Math.round(decoded[sIdx + 1] * a + 255 * (1 - a));
        rgb[dIdx + 2] = Math.round(decoded[sIdx + 2] * a + 255 * (1 - a));
      }
    }

    cachedLogoAsset = {
      width: dstW,
      height: dstH,
      compressedRgb: zlib.deflateSync(rgb),
    };
    return cachedLogoAsset;
  } catch {
    cachedLogoAsset = null;
    return null;
  }
}

export function escapePdfText(text: string): string {
  const ascii = text
    .replace(/[–—]/g, "-")
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/•|·/g, "*")
    .replace(/✓/g, "OK")
    .replace(/[^\x20-\x7E]/g, " ");
  return ascii.replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
}

export function wrapPdfText(text: string, maxChars: number): string[] {
  const clean = (text || "").replace(/\s+/g, " ").trim();
  if (!clean) return [""];
  const words = clean.split(" ");
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    if (!current) {
      current = word;
    } else if (current.length + 1 + word.length <= maxChars) {
      current += ` ${word}`;
    } else {
      lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

export type RgbColor = [number, number, number];

const NAVY: RgbColor = [13 / 255, 32 / 255, 99 / 255];
const PRIMARY_BLUE: RgbColor = [81 / 255, 112 / 255, 255 / 255];
const SLATE_DARK: RgbColor = [15 / 255, 23 / 255, 42 / 255];
const SLATE_MUTED: RgbColor = [100 / 255, 116 / 255, 139 / 255];
const BORDER_SLATE: RgbColor = [203 / 255, 213 / 255, 225 / 255];
const BG_LIGHT: RgbColor = [244 / 255, 247 / 255, 252 / 255];
const BG_BLUE_SOFT: RgbColor = [239 / 255, 244 / 255, 255 / 255];
const BG_AMBER_SOFT: RgbColor = [255 / 255, 251 / 255, 235 / 255];
const BORDER_AMBER: RgbColor = [252 / 255, 211 / 255, 77 / 255];
const EMERALD_BG: RgbColor = [236 / 255, 253 / 255, 245 / 255];
const EMERALD_TEXT: RgbColor = [5 / 255, 150 / 255, 105 / 255];
const WHITE: RgbColor = [1, 1, 1];

export class ScoutPdfDocument {
  private readonly pageWidth = 595.28;
  private readonly pageHeight = 841.89;
  private readonly marginX = 42;
  private readonly bottomMargin = 48;
  private readonly pages: string[][] = [];
  private cursorY = 795;
  private readonly logo: RgbImageAsset | null;

  constructor() {
    this.logo = loadScoutLogoAsset();
    this.newPage();
  }

  get contentWidth(): number {
    return this.pageWidth - this.marginX * 2;
  }

  private currentStream(): string[] {
    return this.pages[this.pages.length - 1];
  }

  private newPage(): void {
    this.pages.push([]);
    this.cursorY = this.pageHeight - 40;
  }

  private ensureSpace(neededHeight: number): void {
    if (this.cursorY - neededHeight < this.bottomMargin) {
      this.newPage();
    }
  }

  private colorFill(c: RgbColor): string {
    return `${c[0].toFixed(3)} ${c[1].toFixed(3)} ${c[2].toFixed(3)} rg`;
  }

  private colorStroke(c: RgbColor): string {
    return `${c[0].toFixed(3)} ${c[1].toFixed(3)} ${c[2].toFixed(3)} RG`;
  }

  private drawRect(
    x: number,
    topY: number,
    w: number,
    h: number,
    fill?: RgbColor,
    stroke?: RgbColor,
    lineWidth = 0.8
  ): void {
    const y = topY - h;
    const cmds = this.currentStream();
    cmds.push("q");
    if (fill) cmds.push(this.colorFill(fill));
    if (stroke) {
      cmds.push(this.colorStroke(stroke));
      cmds.push(`${lineWidth} w`);
    }
    const op = fill && stroke ? "B" : fill ? "f" : "S";
    cmds.push(`${x.toFixed(2)} ${y.toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re ${op}`);
    cmds.push("Q");
  }

  private drawLine(x1: number, y1: number, x2: number, y2: number, stroke: RgbColor, lineWidth = 1): void {
    const cmds = this.currentStream();
    cmds.push("q");
    cmds.push(this.colorStroke(stroke));
    cmds.push(`${lineWidth} w`);
    cmds.push(`${x1.toFixed(2)} ${y1.toFixed(2)} m ${x2.toFixed(2)} ${y2.toFixed(2)} l S`);
    cmds.push("Q");
  }

  private drawTextLine(
    text: string,
    x: number,
    baselineY: number,
    options?: { size?: number; bold?: boolean; color?: RgbColor }
  ): void {
    const size = options?.size ?? 9.5;
    const font = options?.bold ? "/F2" : "/F1";
    const color = options?.color ?? SLATE_DARK;
    const cmds = this.currentStream();
    cmds.push("BT");
    cmds.push(`${font} ${size} Tf`);
    cmds.push(this.colorFill(color));
    cmds.push(`1 0 0 1 ${x.toFixed(2)} ${baselineY.toFixed(2)} Tm`);
    cmds.push(`(${escapePdfText(text)}) Tj`);
    cmds.push("ET");
  }

  drawTopHeader(params: {
    badge: string;
    title: string;
    subtitle: string;
    rightMetaLines: string[];
  }): void {
    const x = this.marginX;
    const w = this.contentWidth;
    const headerH = 74;
    this.ensureSpace(headerH + 16);

    // Logo resmi SCOUT di pojok kiri atas header
    let textStartX = x;
    if (this.logo) {
      const logoDrawW = 72;
      const logoDrawH = (this.logo.height / this.logo.width) * logoDrawW;
      const logoBottomY = this.cursorY - Math.min(48, logoDrawH) - 4;
      const cmds = this.currentStream();
      cmds.push("q");
      cmds.push(
        `${logoDrawW.toFixed(2)} 0 0 ${logoDrawH.toFixed(2)} ${x.toFixed(2)} ${logoBottomY.toFixed(2)} cm`
      );
      cmds.push("/Im1 Do");
      cmds.push("Q");
      textStartX = x + logoDrawW + 14;
    }

    // Badge & Title di sebelah logo
    this.drawRect(textStartX, this.cursorY - 2, 168, 15, BG_BLUE_SOFT, PRIMARY_BLUE, 0.5);
    this.drawTextLine(params.badge, textStartX + 6, this.cursorY - 12.5, {
      size: 7.5,
      bold: true,
      color: PRIMARY_BLUE,
    });

    this.drawTextLine(params.title, textStartX, this.cursorY - 31, {
      size: 15,
      bold: true,
      color: NAVY,
    });
    this.drawTextLine(params.subtitle, textStartX, this.cursorY - 46, {
      size: 8.5,
      bold: false,
      color: SLATE_MUTED,
    });

    // Metadata kanan
    let metaY = this.cursorY - 14;
    for (const line of params.rightMetaLines.slice(0, 3)) {
      this.drawTextLine(line, x + w - 155, metaY, {
        size: 8,
        bold: false,
        color: SLATE_MUTED,
      });
      metaY -= 12;
    }

    // Garis pemisah header biru SCOUT
    this.drawLine(x, this.cursorY - headerH + 10, x + w, this.cursorY - headerH + 10, PRIMARY_BLUE, 1.8);
    this.cursorY -= headerH + 2;
  }

  drawIdentityAndScore(params: {
    identitas: Array<{ label: string; value: string }>;
    skor: number;
    kategori: string;
    skorNote: string;
    extraStatusLabel?: string;
  }): void {
    const x = this.marginX;
    const w = this.contentWidth;
    const leftW = w * 0.62 - 6;
    const rightW = w * 0.38 - 6;
    const rightX = x + leftW + 12;
    const noteLines = wrapPdfText(params.skorNote, 32).slice(0, 4);
    const cardH = Math.max(102, 40 + Math.ceil(params.identitas.length / 2) * 24, 68 + noteLines.length * 11);

    this.ensureSpace(cardH + 12);

    // Box Kiri: Identitas Usaha
    this.drawRect(x, this.cursorY, leftW, cardH, BG_LIGHT, BORDER_SLATE, 0.8);
    this.drawTextLine("IDENTITAS USAHA", x + 12, this.cursorY - 16, {
      size: 8,
      bold: true,
      color: PRIMARY_BLUE,
    });

    const colW = (leftW - 24) / 2;
    params.identitas.slice(0, 6).forEach((item, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const cellX = x + 12 + col * colW;
      const cellTop = this.cursorY - 31 - row * 23;
      this.drawTextLine(item.label, cellX, cellTop, { size: 7.5, color: SLATE_MUTED });
      this.drawTextLine(item.value.slice(0, 26), cellX, cellTop - 10, {
        size: 8.5,
        bold: true,
        color: SLATE_DARK,
      });
    });

    // Box Kanan: Readiness Score
    this.drawRect(rightX, this.cursorY, rightW, cardH, BG_BLUE_SOFT, PRIMARY_BLUE, 1);
    this.drawTextLine("SCF READINESS SCORE", rightX + 12, this.cursorY - 16, {
      size: 8,
      bold: true,
      color: PRIMARY_BLUE,
    });
    this.drawTextLine(`${params.skor}`, rightX + 12, this.cursorY - 43, {
      size: 26,
      bold: true,
      color: NAVY,
    });
    this.drawTextLine("/ 100", rightX + 50, this.cursorY - 43, {
      size: 11,
      bold: true,
      color: SLATE_MUTED,
    });

    const isGood = params.skor >= 75;
    this.drawRect(
      rightX + 95,
      this.cursorY - 28,
      rightW - 107,
      16,
      isGood ? EMERALD_BG : BG_AMBER_SOFT,
      isGood ? EMERALD_TEXT : BORDER_AMBER,
      0.6
    );
    this.drawTextLine(params.kategori.slice(0, 16), rightX + 100, this.cursorY - 39, {
      size: 7.5,
      bold: true,
      color: isGood ? EMERALD_TEXT : NAVY,
    });

    let ny = this.cursorY - 60;
    for (const ln of noteLines) {
      this.drawTextLine(ln, rightX + 12, ny, { size: 7.5, color: SLATE_DARK });
      ny -= 10.5;
    }

    if (params.extraStatusLabel) {
      this.drawTextLine(params.extraStatusLabel, rightX + 12, this.cursorY - cardH + 10, {
        size: 7.5,
        bold: true,
        color: NAVY,
      });
    }

    this.cursorY -= cardH + 14;
  }

  drawSectionTitle(title: string): void {
    this.ensureSpace(28);
    this.drawTextLine(title, this.marginX, this.cursorY - 12, {
      size: 10.5,
      bold: true,
      color: NAVY,
    });
    this.drawLine(
      this.marginX,
      this.cursorY - 17,
      this.marginX + this.contentWidth,
      this.cursorY - 17,
      PRIMARY_BLUE,
      1.2
    );
    this.cursorY -= 24;
  }

  drawTable(headers: string[], colWidths: number[], rows: string[][]): void {
    const xStart = this.marginX;
    const headerH = 20;

    const drawHeaderRow = () => {
      this.ensureSpace(headerH + 18);
      this.drawRect(xStart, this.cursorY, this.contentWidth, headerH, BG_BLUE_SOFT, BORDER_SLATE, 0.7);
      let cx = xStart;
      headers.forEach((h, i) => {
        this.drawTextLine(h, cx + 6, this.cursorY - 13, { size: 8, bold: true, color: NAVY });
        cx += colWidths[i];
      });
      this.cursorY -= headerH;
    };

    drawHeaderRow();

    rows.forEach((row, rIdx) => {
      const wrappedCols = row.map((cell, cIdx) => {
        const approxChars = Math.max(8, Math.floor((colWidths[cIdx] - 10) / 4.5));
        return wrapPdfText(cell || "-", approxChars);
      });
      const maxLines = Math.max(1, ...wrappedCols.map((c) => c.length));
      const rowH = maxLines * 10.5 + 8;

      if (this.cursorY - rowH < this.bottomMargin) {
        this.newPage();
        drawHeaderRow();
      }

      this.drawRect(
        xStart,
        this.cursorY,
        this.contentWidth,
        rowH,
        rIdx % 2 === 1 ? BG_LIGHT : WHITE,
        BORDER_SLATE,
        0.5
      );

      let cx = xStart;
      wrappedCols.forEach((lines, cIdx) => {
        let ly = this.cursorY - 12;
        for (const line of lines) {
          this.drawTextLine(line, cx + 6, ly, {
            size: 8,
            bold: cIdx === 0,
            color: cIdx === 0 ? NAVY : SLATE_DARK,
          });
          ly -= 10.5;
        }
        cx += colWidths[cIdx];
      });

      this.cursorY -= rowH;
    });

    this.cursorY -= 12;
  }

  drawBulletCards(
    items: Array<{ title: string; badge?: string; body: string }>
  ): void {
    const x = this.marginX;
    const w = this.contentWidth;
    for (const item of items) {
      const bodyLines = wrapPdfText(item.body, 96);
      const boxH = 22 + bodyLines.length * 10.5;
      this.ensureSpace(boxH + 6);
      this.drawRect(x, this.cursorY, w, boxH, WHITE, BORDER_SLATE, 0.7);
      this.drawTextLine(item.title, x + 10, this.cursorY - 13, {
        size: 8.5,
        bold: true,
        color: NAVY,
      });
      if (item.badge) {
        this.drawTextLine(item.badge, x + w - 155, this.cursorY - 13, {
          size: 8,
          bold: true,
          color: PRIMARY_BLUE,
        });
      }
      let ly = this.cursorY - 25;
      for (const ln of bodyLines) {
        this.drawTextLine(ln, x + 10, ly, { size: 8, color: SLATE_DARK });
        ly -= 10.5;
      }
      this.cursorY -= boxH + 6;
    }
    this.cursorY -= 6;
  }

  drawCalloutBox(title: string, items: string[], tone: "amber" | "blue" = "blue"): void {
    const x = this.marginX;
    const w = this.contentWidth;
    const wrappedAll: string[] = [];
    for (const item of items) {
      const lines = wrapPdfText(`* ${item}`, 96);
      wrappedAll.push(...lines);
    }
    const boxH = 24 + wrappedAll.length * 10.5;
    this.ensureSpace(boxH + 10);

    const fill = tone === "amber" ? BG_AMBER_SOFT : BG_BLUE_SOFT;
    const border = tone === "amber" ? BORDER_AMBER : PRIMARY_BLUE;
    this.drawRect(x, this.cursorY, w, boxH, fill, border, 0.8);
    this.drawTextLine(title, x + 10, this.cursorY - 14, {
      size: 8.5,
      bold: true,
      color: NAVY,
    });
    let ly = this.cursorY - 26;
    for (const ln of wrappedAll) {
      this.drawTextLine(ln, x + 10, ly, { size: 8, color: SLATE_DARK });
      ly -= 10.5;
    }
    this.cursorY -= boxH + 10;
  }

  toBuffer(): Buffer {
    const totalPages = this.pages.length;
    for (let i = 0; i < totalPages; i++) {
      const cmds = this.pages[i];
      // Footer halaman konsisten
      cmds.push("q");
      cmds.push(this.colorStroke(BORDER_SLATE));
      cmds.push("0.6 w");
      cmds.push(`${this.marginX} 34 m ${this.pageWidth - this.marginX} 34 l S`);
      cmds.push("Q");

      const leftFooter = "SCOUT - Pendamping Pra-Kurasi Securities Crowdfunding (POJK No. 57/POJK.04/2020)";
      const rightFooter = `Halaman ${i + 1} dari ${totalPages}`;
      cmds.push("BT", "/F1 7.5 Tf", this.colorFill(SLATE_MUTED), `1 0 0 1 ${this.marginX} 22 Tm`, `(${escapePdfText(leftFooter)}) Tj`, "ET");
      cmds.push("BT", "/F1 7.5 Tf", this.colorFill(SLATE_MUTED), `1 0 0 1 ${this.pageWidth - this.marginX - 65} 22 Tm`, `(${escapePdfText(rightFooter)}) Tj`, "ET");
    }

    // PDF Objects:
    // 1: Catalog, 2: Pages, 3: Helvetica, 4: Helvetica-Bold, (5: Logo Image optional), lalu pairs (Page, Content)
    const hasLogo = Boolean(this.logo);
    const firstPageObjId = hasLogo ? 6 : 5;
    const xObjResource = hasLogo ? " /XObject << /Im1 5 0 R >>" : "";

    const objects: Array<{ id: number; body: Buffer }> = [];
    const pageIds: number[] = [];

    for (let i = 0; i < totalPages; i++) {
      const pageId = firstPageObjId + i * 2;
      const contentId = pageId + 1;
      pageIds.push(pageId);

      const streamBuf = Buffer.from(this.pages[i].join("\n"), "utf8");
      objects.push({
        id: pageId,
        body: Buffer.from(
          `${pageId} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${this.pageWidth.toFixed(2)} ${this.pageHeight.toFixed(2)}] /Contents ${contentId} 0 R /Resources << /Font << /F1 3 0 R /F2 4 0 R >>${xObjResource} >> >>\nendobj\n`,
          "utf8"
        ),
      });
      objects.push({
        id: contentId,
        body: Buffer.concat([
          Buffer.from(`${contentId} 0 obj\n<< /Length ${streamBuf.length} >>\nstream\n`, "utf8"),
          streamBuf,
          Buffer.from("\nendstream\nendobj\n", "utf8"),
        ]),
      });
    }

    const baseObjects: Array<{ id: number; body: Buffer }> = [
      { id: 1, body: Buffer.from("1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n", "utf8") },
      {
        id: 2,
        body: Buffer.from(
          `2 0 obj\n<< /Type /Pages /Kids [${pageIds.map((p) => `${p} 0 R`).join(" ")}] /Count ${pageIds.length} >>\nendobj\n`,
          "utf8"
        ),
      },
      {
        id: 3,
        body: Buffer.from(
          "3 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>\nendobj\n",
          "utf8"
        ),
      },
      {
        id: 4,
        body: Buffer.from(
          "4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>\nendobj\n",
          "utf8"
        ),
      },
    ];

    if (this.logo) {
      const imgHeader = Buffer.from(
        `5 0 obj\n<< /Type /XObject /Subtype /Image /Width ${this.logo.width} /Height ${this.logo.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /FlateDecode /Length ${this.logo.compressedRgb.length} >>\nstream\n`,
        "utf8"
      );
      const imgFooter = Buffer.from("\nendstream\nendobj\n", "utf8");
      baseObjects.push({
        id: 5,
        body: Buffer.concat([imgHeader, this.logo.compressedRgb, imgFooter]),
      });
    }

    const allObjs = [...baseObjects, ...objects].sort((a, b) => a.id - b.id);
    const parts: Buffer[] = [
      Buffer.concat([
        Buffer.from("%PDF-1.4\n", "ascii"),
        Buffer.from([0x25, 0xe2, 0xe3, 0xcf, 0xd3, 0x0a]),
      ]),
    ];
    const offsets: number[] = [0];
    let currentLen = parts[0].length;

    for (const obj of allObjs) {
      offsets[obj.id] = currentLen;
      parts.push(obj.body);
      currentLen += obj.body.length;
    }

    const xrefStart = currentLen;
    const xrefLines: string[] = [`xref\n0 ${allObjs.length + 1}\n`, "0000000000 65535 f \n"];
    for (let id = 1; id <= allObjs.length; id++) {
      xrefLines.push(`${String(offsets[id]).padStart(10, "0")} 00000 n \n`);
    }
    xrefLines.push(
      `trailer\n<< /Size ${allObjs.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF\n`
    );
    parts.push(Buffer.from(xrefLines.join(""), "utf8"));

    return Buffer.concat(parts);
  }
}
