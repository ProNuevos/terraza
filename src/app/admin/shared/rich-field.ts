import { afterNextRender, Component, computed, DestroyRef, effect, ElementRef, inject, input, output, signal, viewChild } from '@angular/core';
import { Editor } from '@tiptap/core';
import { TextAlign } from '@tiptap/extension-text-align';
import { TextStyleKit } from '@tiptap/extension-text-style';
import StarterKit from '@tiptap/starter-kit';
import { FONTS, fontStack, Html } from '../../core/content/content.model';
import { ContentStore } from '../../core/content/content.store';
import { sanitizeHtml } from '../../core/content/sanitize';
import { themeVariables } from '../../public-site/theme';
import { Icon } from './icon';

@Component({
  selector: 'app-rich-field',
  imports: [Icon],
  templateUrl: './rich-field.html',
  host: { class: 'block' },
})
export class RichField {
  readonly label = input.required<string>();
  readonly value = input.required<Html>();
  readonly dark = input(false);
  readonly valueChange = output<Html>();

  protected readonly fonts = FONTS;
  protected readonly stack = fontStack;
  protected readonly sizes = [
    { label: 'Pequeño', value: '0.8em' },
    { label: 'Grande', value: '1.25em' },
    { label: 'Muy grande', value: '1.5em' },
    { label: 'Enorme', value: '2em' },
  ];
  protected readonly colors = [
    { label: 'Color principal', value: 'var(--teal)' },
    { label: 'Color de acento', value: 'var(--coral)' },
    { label: 'Color destacado', value: 'var(--mango)' },
    { label: 'Oscuro', value: 'var(--plum)' },
    { label: 'Blanco', value: '#ffffff' },
  ];
  protected readonly linking = signal(false);
  private readonly revision = signal(0);
  private readonly store = inject(ContentStore);
  private readonly theme = computed(() => themeVariables(this.store.draft(), ''));

  private readonly host = viewChild.required<ElementRef<HTMLElement>>('editor');
  private editor?: Editor;
  private emitted = '';

  constructor() {
    afterNextRender(() => this.create());
    effect(() => {
      const value = this.value();
      if (this.editor && value !== this.emitted) {
        this.emitted = value;
        this.editor.commands.setContent(value, { emitUpdate: false });
      }
    });
    effect(() => {
      const element = this.host().nativeElement;
      Object.entries(this.theme()).forEach(([name, value]) => element.style.setProperty(name, value));
    });
    inject(DestroyRef).onDestroy(() => this.editor?.destroy());
  }

  protected swatch(value: string): string {
    const match = /^var\((--[\w-]+)\)$/.exec(value);
    return match ? this.theme()[match[1]] : value;
  }

  protected active(name: string | Record<string, string>): boolean {
    this.revision();
    return !!this.editor?.isActive(name as string);
  }

  protected style(attribute: 'fontFamily' | 'fontSize'): string {
    this.revision();
    return this.editor?.getAttributes('textStyle')[attribute] ?? '';
  }

  protected run(command: 'undo' | 'redo' | 'toggleBold' | 'toggleItalic' | 'toggleUnderline' | 'toggleStrike' | 'toggleBulletList' | 'toggleOrderedList'): void {
    this.editor?.chain().focus()[command]().run();
  }

  protected align(value: 'left' | 'center' | 'right'): void {
    this.editor?.chain().focus().setTextAlign(value).run();
  }

  protected font(value: string): void {
    const chain = this.editor?.chain().focus();
    (value ? chain?.setFontFamily(value) : chain?.unsetFontFamily())?.run();
  }

  protected size(value: string): void {
    const chain = this.editor?.chain().focus();
    (value ? chain?.setFontSize(value) : chain?.unsetFontSize())?.run();
  }

  protected color(value: string): void {
    this.editor?.chain().focus().setColor(value).run();
  }

  protected clear(): void {
    this.editor?.chain().focus().unsetAllMarks().unsetTextAlign().run();
  }

  protected link(url: string): void {
    const chain = this.editor?.chain().focus().extendMarkRange('link');
    const href = url.trim();
    if (!href) {
      chain?.unsetLink().run();
    } else {
      chain?.setLink({ href: /^(https?:|mailto:|tel:|#)/i.test(href) ? href : `https://${href}` }).run();
    }
    this.linking.set(false);
  }

  private create(): void {
    this.emitted = this.value();
    this.editor = new Editor({
      element: this.host().nativeElement,
      content: this.emitted,
      extensions: [
        StarterKit.configure({ heading: false, blockquote: false, code: false, codeBlock: false, horizontalRule: false, link: { openOnClick: false } }),
        TextStyleKit.configure({ backgroundColor: false, lineHeight: false }),
        TextAlign.configure({ types: ['paragraph'] }),
      ],
      editorProps: { attributes: { role: 'textbox', 'aria-multiline': 'true', 'aria-label': this.label() } },
      onUpdate: ({ editor }) => {
        this.emitted = sanitizeHtml(editor.getHTML());
        this.valueChange.emit(this.emitted);
      },
      onTransaction: () => this.revision.update(n => n + 1),
    });
  }
}
