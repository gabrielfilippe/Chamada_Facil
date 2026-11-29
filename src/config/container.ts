import { RepositorioDisciplinasFirebase } from '../repositories/firebase/RepositorioDisciplinasFirebase';
import { RepositorioPresencasFirebase } from '../repositories/firebase/RepositorioPresencasFirebase';
import { RepositorioSessoesFirebase } from '../repositories/firebase/RepositorioSessoesFirebase';
import { ServicoLocalizacaoExpo } from '../services/ServicoLocalizacaoExpo';
import { ServicoChamada } from '../services/ServicoChamada';
import { ServicoCheckin } from '../services/checkin/ServicoCheckin';
import { ComparadorFacialPorProporcoes } from '../services/facial/ComparadorFacialPorProporcoes';
import { DetectorFacialMLKit } from '../services/facial/DetectorFacialMLKit';
import { ServicoVerificacaoFacial } from '../services/facial/ServicoVerificacaoFacial';
import { ServicoGestaoDeAlunos } from '../services/ServicoGestaoDeAlunos';
import { ServicoHistorico } from '../services/ServicoHistorico';
import { RepositorioFotoFacialFirebase } from '../repositories/firebase/RepositorioFotoFacialFirebase';
import { RepositorioUsuariosFirebase } from '../repositories/firebase/RepositorioUsuariosFirebase';
import { RepositorioDisciplinas, RepositorioFotoFacial, RepositorioPresencas, RepositorioSessoes, ServicoLocalizacao, RepositorioUsuarios, ServicoAutenticacao } from '../repositories/contratos';
import { ServicoAutenticacaoFirebase } from '../services/ServicoAutenticacaoFirebase';

// Raiz de composição: é o único lugar que escolhe as implementações concretas (Firebase).
// Todo o resto do app recebe apenas as interfaces.
export const servicoAutenticacao: ServicoAutenticacao = new ServicoAutenticacaoFirebase();
export const repositorioUsuarios: RepositorioUsuarios = new RepositorioUsuariosFirebase();
export const repositorioFotoFacial: RepositorioFotoFacial = new RepositorioFotoFacialFirebase();
export const repositorioDisciplinas: RepositorioDisciplinas = new RepositorioDisciplinasFirebase();
export const repositorioSessoes: RepositorioSessoes = new RepositorioSessoesFirebase();
export const repositorioPresencas: RepositorioPresencas = new RepositorioPresencasFirebase();
export const servicoLocalizacao: ServicoLocalizacao = new ServicoLocalizacaoExpo();
export const servicoChamada = new ServicoChamada(repositorioSessoes, repositorioPresencas, repositorioUsuarios, servicoLocalizacao);
export const servicoCheckin = new ServicoCheckin(servicoLocalizacao, repositorioPresencas);
export const servicoVerificacaoFacial = new ServicoVerificacaoFacial(new DetectorFacialMLKit(), new ComparadorFacialPorProporcoes());
export const servicoHistorico = new ServicoHistorico(repositorioSessoes, repositorioPresencas);
export const servicoGestaoDeAlunos = new ServicoGestaoDeAlunos(repositorioUsuarios, repositorioFotoFacial, repositorioDisciplinas);
