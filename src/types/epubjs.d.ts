declare module "epubjs" {
  export interface EpubRendition {
    display(target?: string): Promise<unknown>;
  }

  export interface EpubBook {
    renderTo(
      target: HTMLElement,
      options: { width?: string | number; height?: string | number; flow?: string },
    ): EpubRendition;
    destroy(): void;
  }

  const ePub: (source: string | ArrayBuffer) => EpubBook;
  export default ePub;
}
