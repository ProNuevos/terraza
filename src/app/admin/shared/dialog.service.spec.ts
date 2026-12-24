import { TestBed } from '@angular/core/testing';
import Swal from 'sweetalert2';
import { ContentRepository, LocalContentRepository } from '../../core/content/content.repository';
import { DialogService } from './dialog.service';

describe('DialogService', () => {
  let dialog: DialogService;

  beforeEach(() => {
    window.matchMedia = () => ({ matches: false, addEventListener: () => {}, removeEventListener: () => {} }) as unknown as MediaQueryList;
    TestBed.configureTestingModule({ providers: [{ provide: ContentRepository, useClass: LocalContentRepository }] });
    dialog = TestBed.inject(DialogService);
  });

  it('resolves true on accept and false on cancel', async () => {
    const accepted = dialog.confirm({ title: '¿Publicar?', action: 'Publicar', tone: 'primary' });
    Swal.clickConfirm();
    expect(await accepted).toBe(true);

    const rejected = dialog.confirm({ title: '¿Borrar?', action: 'Borrar' });
    Swal.clickCancel();
    expect(await rejected).toBe(false);
  });

  it('shows user text as plain text', async () => {
    const answer = dialog.confirm({ title: '¿Borrar "<img src=x>"?', text: '<b>todo</b>', action: 'Borrar' });
    expect(Swal.getPopup()!.querySelector('b, img[src="x"]')).toBeNull();
    // jsdom has no innerText rendering: titleText is assigned to the property only.
    expect(Swal.getTitle()!.innerText).toContain('<img src=x>');
    Swal.clickCancel();
    await answer;
  });
});
