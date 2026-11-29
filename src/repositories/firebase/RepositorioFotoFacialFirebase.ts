import { deleteObject, getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { armazenamento } from '../../config/firebase';
import { RepositorioFotoFacial } from '../contratos';

export class RepositorioFotoFacialFirebase implements RepositorioFotoFacial {
  async enviar(uid: string, caminhoLocalDaFoto: string): Promise<string> {
    const resposta = await fetch(caminhoLocalDaFoto);
    const conteudoBinario = await resposta.blob();
    const referenciaDaFoto = ref(armazenamento, `faces/${uid}.jpg`);
    await uploadBytes(referenciaDaFoto, conteudoBinario, { contentType: 'image/jpeg' });
    return getDownloadURL(referenciaDaFoto);
  }

  async remover(uid: string): Promise<void> {
    await deleteObject(ref(armazenamento, `faces/${uid}.jpg`));
  }
}
