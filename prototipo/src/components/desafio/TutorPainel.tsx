import type { EtapaDesafio } from '@shared/contrato';

export default function TutorPainel({ etapa }: { etapa: EtapaDesafio }) {
  return <aside>Tutor {etapa}</aside>;
}
