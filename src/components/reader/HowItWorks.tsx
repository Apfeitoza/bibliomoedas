import {
  Award,
  BookCheck,
  Coins,
  Gift,
  HeartHandshake,
  ShieldCheck,
} from 'lucide-react';
import { Badge } from '../ui/Badge';
import { Card } from '../ui/Card';

/**
 * Tela 5: Página informativa "Como Funciona" explicando visualmente
 * as regras de pontuação (RN01), reserva de brindes (RN02) e triagem de doações (RN03).
 */
export function HowItWorks() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-primary-dark">
          Como Funcionam as Bibliomoedas (B$)
        </h1>
        <p className="text-sm text-slate-600 mt-0.5">
          Conheça as regras simples e transparentes de incentivo à leitura da
          Biblioteca Pública Municipal de Assis &ldquo;Nina Silva&rdquo;.
        </p>
      </div>

      {/* 1. Diferença entre Saldo Disponível e Pontos Totais (RN01 / RN02) */}
      <Card as="section">
        <div className="flex items-center gap-2 mb-3">
          <Coins size={20} aria-hidden="true" className="text-primary" />
          <h2 className="text-lg font-bold text-primary-dark">
            1. O que são Bibliomoedas e como seus pontos funcionam
          </h2>
        </div>
        <p className="text-sm text-slate-700 leading-relaxed mb-4">
          A cada leitura em dia ou doação aprovada, você conquista{' '}
          <strong>Bibliomoedas (B$)</strong>. Para que você possa trocar brindes
          sem jamais perder suas conquistas como leitor, o sistema separa seus
          pontos em dois indicadores:
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="bg-neutral rounded-md p-3.5 border border-slate-200 border-l-4 border-l-primary">
            <h3 className="text-sm font-bold text-primary-dark">
              Saldo Disponível (B$)
            </h3>
            <p className="text-xs text-slate-700 mt-1 leading-relaxed">
              É a sua carteira para trocar por brindes na vitrine. O saldo é
              debitado apenas quando você confirma uma reserva.
            </p>
          </div>
          <div className="bg-neutral rounded-md p-3.5 border border-slate-200 border-l-4 border-l-diamond">
            <h3 className="text-sm font-bold text-slate-900">
              Pontos Totais Acumulados
            </h3>
            <p className="text-xs text-slate-700 mt-1 leading-relaxed">
              Representam toda a sua jornada literária.{' '}
              <strong>Nunca diminuem com resgates</strong> e definem seu Nível e
              sua colocação no Ranking Geral.
            </p>
          </div>
        </div>
      </Card>

      {/* 2. Regras de Pontuação em Empréstimos e Devoluções (RN01) */}
      <Card as="section">
        <div className="flex items-center gap-2 mb-3">
          <BookCheck size={20} aria-hidden="true" className="text-primary" />
          <h2 className="text-lg font-bold text-primary-dark">
            2. Como ganhar Bibliomoedas (Empréstimos e Devoluções)
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="bg-neutral rounded-md p-3.5 border border-slate-200 flex items-start justify-between gap-3">
            <div>
              <p className="text-sm font-bold text-slate-900">
                Empréstimo realizado
              </p>
              <p className="text-xs text-slate-600 mt-0.5">
                Limite de até 2 empréstimos pontuados por semana (domingo a
                sábado).
              </p>
            </div>
            <span className="text-xs font-extrabold bg-emerald-100 text-emerald-900 px-2.5 py-1 rounded-full whitespace-nowrap">
              +B$ 1
            </span>
          </div>

          <div className="bg-neutral rounded-md p-3.5 border border-slate-200 flex items-start justify-between gap-3">
            <div>
              <p className="text-sm font-bold text-slate-900">
                Devolução no prazo
              </p>
              <p className="text-xs text-slate-600 mt-0.5">
                Bônus extra para até 2 devoluções pontuais por semana.
              </p>
            </div>
            <span className="text-xs font-extrabold bg-emerald-100 text-emerald-900 px-2.5 py-1 rounded-full whitespace-nowrap">
              +B$ 5
            </span>
          </div>

          <div className="bg-neutral rounded-md p-3.5 border border-slate-200 flex items-start justify-between gap-3">
            <div>
              <p className="text-sm font-bold text-slate-900">
                Devolução antecipada (3+ dias)
              </p>
              <p className="text-xs text-slate-600 mt-0.5">
                Devolveu 3 ou mais dias antes do vencimento? O livro circula
                mais rápido e você ganha bônus maior!
              </p>
            </div>
            <span className="text-xs font-extrabold bg-emerald-100 text-emerald-900 px-2.5 py-1 rounded-full whitespace-nowrap">
              +B$ 10
            </span>
          </div>

          <div className="bg-neutral rounded-md p-3.5 border border-slate-200 flex items-start justify-between gap-3">
            <div>
              <p className="text-sm font-bold text-slate-900">
                Devolução em atraso
              </p>
              <p className="text-xs text-slate-600 mt-0.5">
                Não gera pontos e pode resultar em suspensão.
              </p>
            </div>
            <span className="text-xs font-extrabold bg-slate-200 text-slate-800 px-2.5 py-1 rounded-full whitespace-nowrap">
              B$ 0
            </span>
          </div>
        </div>
      </Card>

      {/* 3. Níveis do Leitor (RN01) */}
      <Card as="section">
        <div className="flex items-center gap-2 mb-3">
          <Award size={20} aria-hidden="true" className="text-primary" />
          <h2 className="text-lg font-bold text-primary-dark">
            3. Níveis do Leitor
          </h2>
        </div>
        <p className="text-xs sm:text-sm text-slate-600 mb-4">
          Conforme seus Pontos Totais aumentam, seu perfil evolui entre 4
          níveis:
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="bg-neutral rounded-md p-3.5 border border-slate-200 flex flex-col gap-2">
            <div>
              <Badge level="bronze">Bronze</Badge>
            </div>
            <p className="text-sm font-extrabold text-slate-900">0 a 49 pts</p>
            <p className="text-xs text-slate-600">
              Início da jornada literária na biblioteca.
            </p>
          </div>

          <div className="bg-neutral rounded-md p-3.5 border border-slate-200 flex flex-col gap-2">
            <div>
              <Badge level="silver">Prata</Badge>
            </div>
            <p className="text-sm font-extrabold text-slate-900">50 a 99 pts</p>
            <p className="text-xs text-slate-600">
              Leitor frequente com devoluções em dia.
            </p>
          </div>

          <div className="bg-neutral rounded-md p-3.5 border border-slate-200 flex flex-col gap-2">
            <div>
              <Badge level="gold">Ouro</Badge>
            </div>
            <p className="text-sm font-extrabold text-slate-900">
              100 a 199 pts
            </p>
            <p className="text-xs text-slate-600">
              Destaque de engajamento e cuidado com o acervo.
            </p>
          </div>

          <div className="bg-neutral rounded-md p-3.5 border border-slate-200 flex flex-col gap-2">
            <div>
              <Badge level="diamond">Diamante</Badge>
            </div>
            <p className="text-sm font-extrabold text-slate-900">200+ pts</p>
            <p className="text-xs text-slate-600">
              Embaixador da leitura comunitária!
            </p>
          </div>
        </div>
      </Card>

      {/* 4. Reserva de Brindes (RN02) e Triagem de Doações (RN03) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card as="section" className="flex flex-col gap-2.5">
          <div className="flex items-center gap-2">
            <Gift size={20} aria-hidden="true" className="text-primary" />
            <h2 className="text-base sm:text-lg font-bold text-primary-dark">
              4. Reserva e Retirada de Brindes
            </h2>
          </div>
          <ol className="list-decimal list-inside text-xs sm:text-sm text-slate-700 flex flex-col gap-1.5 leading-relaxed">
            <li>
              Escolha um brinde disponível com estoque na{' '}
              <strong>Vitrine de Brindes</strong>.
            </li>
            <li>
              Confirme a reserva: o valor em <code>B$</code> é descontado do seu
              Saldo Disponível e o item fica separado para você.
            </li>
            <li>
              Apresente o <strong>código de retirada gerado</strong> no balcão
              da Biblioteca &ldquo;Nina Silva&rdquo;.
            </li>
          </ol>
        </Card>

        <Card as="section" className="flex flex-col gap-2.5">
          <div className="flex items-center gap-2">
            <HeartHandshake
              size={20}
              aria-hidden="true"
              className="text-primary"
            />
            <h2 className="text-base sm:text-lg font-bold text-primary-dark">
              5. Triagem de Doações (+B$ 10 a +B$ 20)
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
            Envie uma <strong>Intenção de Doação</strong> com foto das condições
            físicas do exemplar. Os pontos não caem automaticamente: após
            entregar o livro no balcão e a equipe aprovar a conservação e
            pertinência literária, você recebe entre <strong>+B$ 10</strong> e{' '}
            <strong>+B$ 20</strong>!
          </p>
          <p className="text-xs text-slate-600 inline-flex items-center gap-1.5 bg-neutral p-2.5 rounded border border-slate-200">
            <ShieldCheck
              size={16}
              aria-hidden="true"
              className="text-primary shrink-0"
            />
            <span>
              Critério essencial: livros limpos, sem mofo, rasgos ou grifos.
            </span>
          </p>
        </Card>
      </div>
    </div>
  );
}
