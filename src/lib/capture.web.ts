import type { RefObject } from 'react';
import type { HostInstance } from 'react-native';

export type Picture = File;

async function svgImage(svg: SVGSVGElement, width: number, height: number) {
  const copy = svg.cloneNode(true) as SVGSVGElement;
  copy.removeAttribute('class');
  copy.removeAttribute('style');
  copy.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  copy.setAttribute('width', String(width));
  copy.setAttribute('height', String(height));
  const img = new Image();
  img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(copy))}`;
  await new Promise((resolve, reject) => { img.onload = resolve; img.onerror = () => reject(new Error('svg')); });
  return img;
}

/** Redessine à la main la carte affichée : fonds, dessins et textes d'une ligne, avec leurs positions et transformations. */
async function paint(view: RefObject<HostInstance | null>, width: number, height: number, type: string): Promise<Blob> {
  const root = view.current as unknown as HTMLElement;
  await document.fonts.ready;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  const zoom = width / root.offsetWidth;
  ctx.scale(zoom, height / root.offsetHeight);

  const draw = async (el: Element): Promise<void> => {
    const css = getComputedStyle(el);
    if (css.display === 'none' || css.visibility === 'hidden') return;
    ctx.save();
    const node = el as HTMLElement;
    const svg = el instanceof SVGSVGElement;
    // Un <svg> n'a pas d'offsetLeft : tous sont calés en haut à gauche de leur cadre.
    const [w, h] = svg ? [parseFloat(css.width), parseFloat(css.height)] : [node.offsetWidth, node.offsetHeight];
    if (!svg && el !== root) ctx.translate(node.offsetLeft, node.offsetTop);
    if (css.transform !== 'none') {
      const [ox, oy] = css.transformOrigin.split(' ').map(parseFloat);
      const m = new DOMMatrix(css.transform);
      ctx.translate(ox, oy);
      ctx.transform(m.a, m.b, m.c, m.d, m.e, m.f);
      ctx.translate(-ox, -oy);
    }
    ctx.globalAlpha *= Number(css.opacity);
    if (css.overflow === 'hidden' && !svg) { ctx.beginPath(); ctx.rect(0, 0, w, h); ctx.clip(); }
    if (svg) {
      const photo = el.querySelector('image')?.getAttribute('href');
      if (photo && w && h) {
        // Photo de l'utilisateur : dessinée directement, recadrée au centre.
        const img = new Image();
        img.src = photo;
        await img.decode();
        const cut = Math.max(w / img.naturalWidth, h / img.naturalHeight);
        ctx.drawImage(img, (img.naturalWidth - w / cut) / 2, (img.naturalHeight - h / cut) / 2, w / cut, h / cut, 0, 0, w, h);
      } else if (w && h) ctx.drawImage(await svgImage(el, w * zoom, h * zoom), 0, 0, w, h);
    } else {
      if (css.backgroundColor !== 'rgba(0, 0, 0, 0)') { ctx.fillStyle = css.backgroundColor; ctx.fillRect(0, 0, w, h); }
      if (!el.children.length && el.textContent) {
        ctx.font = `${css.fontWeight} ${css.fontSize} ${css.fontFamily}`;
        ctx.fillStyle = css.color;
        ctx.textBaseline = 'middle';
        ctx.direction = css.direction as CanvasDirection;
        const centered = css.textAlign === 'center';
        const right = css.textAlign === 'right' || css.textAlign === 'end';
        ctx.textAlign = centered ? 'center' : right ? 'right' : 'left';
        ctx.fillText(el.textContent, centered ? w / 2 : right ? w : 0, h / 2, w);
      } else for (const child of el.children) await draw(child);
    }
    ctx.restore();
  };
  await draw(root);
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, 0.88));
  canvas.width = canvas.height = 0; // rend la mémoire : un calendrier compte treize pages
  if (!blob) throw new Error('image');
  return blob;
}
export const makePicture = async (view: RefObject<HostInstance | null>, width: number, height: number): Promise<Picture> =>
  new File([await paint(view, width, height, 'image/png')], 'mon-ciel.png', { type: 'image/png' });
export const makeJpeg = async (view: RefObject<HostInstance | null>, width: number, height: number) =>
  new Uint8Array(await (await paint(view, width, height, 'image/jpeg')).arrayBuffer());

/** Sur le web, imprimer passe par la feuille de partage (iPhone) ou par le fichier téléchargé. */
export const canPrint = false;
export type Pdf = File;
export const makePdfFile = async (bytes: Uint8Array<ArrayBuffer>, name: string): Promise<Pdf> => new File([bytes], name, { type: 'application/pdf' });
export const sharePdf = (pdf: Pdf) => sharePicture(pdf);
export const printPdf = sharePdf;

export async function sharePicture(picture: File, text?: string) {
  const data = { files: [picture], ...(text ? { text } : {}) };
  if (navigator.canShare?.(data)) {
    // Fermer la feuille de partage n'est pas une erreur.
    return navigator.share(data).catch((e) => { if (e?.name !== 'AbortError') throw e; });
  }
  const url = URL.createObjectURL(picture);
  const a = Object.assign(document.createElement('a'), { href: url, download: picture.name });
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
