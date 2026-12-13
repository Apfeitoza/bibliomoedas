import { useState } from 'react';
import type { Book } from './types/library';
import { Badge } from './components/ui/Badge';
import { BookCard } from './components/ui/BookCard';
import { Button } from './components/ui/Button';
import { Card } from './components/ui/Card';
import { Input } from './components/ui/Input';
import { Modal } from './components/ui/Modal';
import { Textarea } from './components/ui/Textarea';

// Exemplares fictícios para demonstrar o componente BookCard no preview do Design System.
const SAMPLE_BOOKS: Book[] = [
  {
    id: 'bk-preview-01',
    tombo: '42391',
    classificationCode: '869.93',
    title: 'Quarto de Despejo: Diário de uma Favelada',
    author: 'Carolina Maria de Jesus',
    synopsis:
      'Relato autêntico e potente do cotidiano na favela do Canindé, em São Paulo, escrito em diários entre 1955 e 1960 por uma das vozes mais importantes da literatura brasileira.',
    category: 'Literatura Brasileira',
    status: 'available',
    coverUrl: '',
  },
  {
    id: 'bk-preview-02',
    tombo: '42392',
    classificationCode: '869.93',
    title: 'Capitães da Areia',
    author: 'Jorge Amado',
    synopsis:
      'Acompanhe a trajetória de Pedro Bala e do grupo de meninos em situação de rua que vivem em um trapiche abandonado em Salvador, buscando liberdade e solidariedade.',
    category: 'Romance',
    status: 'borrowed',
    coverUrl: '',
  },
];

export function App() {
  // Estados locais para testar interatividade dos campos e do modal no navegador.
  const [readerName, setReaderName] = useState<string>('');
  const [donationNotes, setDonationNotes] = useState<string>('');
  const [showValidationErrors, setShowValidationErrors] =
    useState<boolean>(false);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [feedbackMessage, setFeedbackMessage] = useState<string>('');

  function handleValidateSampleForm() {
    if (!readerName.trim() || !donationNotes.trim()) {
      setShowValidationErrors(true);
      setFeedbackMessage('');
      return;
    }
    setShowValidationErrors(false);
    setFeedbackMessage('Campos validados com sucesso no preview!');
  }

  function handleConfirmModal() {
    setIsModalOpen(false);
    setFeedbackMessage('Ação confirmada no Modal com sucesso!');
  }

  return (
    <div className="min-h-screen bg-neutral text-slate-900 py-6 px-4 sm:px-6">
      <div className="max-w-3xl mx-auto flex flex-col gap-6">
        {/* Cabeçalho do Preview */}
        <header className="border-b border-slate-200 pb-4">
          <p className="text-xs font-bold uppercase tracking-wider text-primary">
            Etapa 2 • Design System
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-primary-dark mt-1">
            Bibliomoedas (B$) — Catálogo de Componentes UI
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Preview Mobile-First e acessível (WCAG 2.1 AA / eMAG) para validação
            visual e navegação por teclado.
          </p>
        </header>

        {/* 1. Botões (Button) */}
        <Card as="section">
          <h2 className="text-lg font-bold text-primary-dark mb-3">
            1. Botões (Button)
          </h2>
          <div className="flex flex-wrap gap-3">
            <Button variant="primary">Primário</Button>
            <Button variant="secondary">Secundário</Button>
            <Button variant="ghost">Fantasma (Ghost)</Button>
            <Button variant="primary" disabled>
              Desabilitado
            </Button>
          </div>
        </Card>

        {/* 2. Selos de Nível e Status (Badge) */}
        <Card as="section">
          <h2 className="text-lg font-bold text-primary-dark mb-3">
            2. Selos de Gamificação e Status (Badge)
          </h2>
          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-slate-600 mr-1">
                Níveis:
              </span>
              <Badge level="bronze">Bronze</Badge>
              <Badge level="silver">Prata</Badge>
              <Badge level="gold">Ouro</Badge>
              <Badge level="diamond">Diamante</Badge>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-slate-600 mr-1">
                Status:
              </span>
              <Badge status="available">Disponível</Badge>
              <Badge status="borrowed">Emprestado</Badge>
              <Badge status="reserved">Reservado</Badge>
              <Badge status="overdue">Atrasado</Badge>
            </div>
          </div>
        </Card>

        {/* 3. Superfície Base (Card) */}
        <Card as="section">
          <h2 className="text-lg font-bold text-primary-dark mb-2">
            3. Superfície Neutra (Card)
          </h2>
          <p className="text-sm text-slate-700">
            Este bloco utiliza o componente <code>Card</code>: superfície branca
            institucional com borda suave e contraste adequado para leitura.
          </p>
        </Card>

        {/* 4. Cards de Livros Retráteis (BookCard) */}
        <section className="flex flex-col gap-3">
          <h2 className="text-lg font-bold text-primary-dark">
            4. Card de Livro com Sinopse Retrátil (BookCard)
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {SAMPLE_BOOKS.map((sampleBook) => (
              <BookCard key={sampleBook.id} book={sampleBook} />
            ))}
          </div>
        </section>

        {/* 5. Campos de Formulário (Input e Textarea) */}
        <Card as="section">
          <h2 className="text-lg font-bold text-primary-dark mb-3">
            5. Formulários Acessíveis (Input e Textarea)
          </h2>
          <div className="flex flex-col gap-4">
            <Input
              label="Nome completo do leitor"
              placeholder="Ex.: Maria Carolina de Souza"
              required
              value={readerName}
              onChange={(event) => setReaderName(event.target.value)}
              helperText="Digite seu nome como consta no cadastro da biblioteca."
              error={
                showValidationErrors && !readerName.trim()
                  ? 'Informe o nome completo do leitor.'
                  : undefined
              }
            />

            <Textarea
              label="Condições físicas do livro para doação"
              placeholder="Ex.: Capa íntegra, sem grifos, rasgos ou sinais de umidade."
              required
              value={donationNotes}
              onChange={(event) => setDonationNotes(event.target.value)}
              error={
                showValidationErrors && !donationNotes.trim()
                  ? 'Descreva as condições físicas do exemplar.'
                  : undefined
              }
            />

            <Input
              label="Código de protocolo (exemplo desabilitado)"
              value="B$-2026-0042"
              disabled
            />

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Button
                type="button"
                variant="primary"
                onClick={handleValidateSampleForm}
              >
                Testar validação de campos
              </Button>
              <Button
                type="button"
                variant="secondary"
                onClick={() => {
                  setShowValidationErrors(false);
                  setFeedbackMessage('');
                }}
              >
                Limpar alertas
              </Button>
            </div>
          </div>
        </Card>

        {/* 6. Janela de Confirmação (Modal) */}
        <Card as="section">
          <h2 className="text-lg font-bold text-primary-dark mb-2">
            6. Janela de Confirmação (Modal)
          </h2>
          <p className="text-sm text-slate-700 mb-4">
            Teste a abertura do modal, navegação com <code>Tab</code> /{' '}
            <code>Shift + Tab</code> e fechamento com a tecla <code>Esc</code>.
          </p>
          <Button
            type="button"
            variant="primary"
            onClick={() => setIsModalOpen(true)}
          >
            Abrir Modal de Confirmação
          </Button>

          {feedbackMessage && (
            <p
              role="status"
              className="mt-3 text-sm font-semibold text-emerald-800 bg-emerald-50 border border-emerald-300 rounded-md px-3 py-2"
            >
              {feedbackMessage}
            </p>
          )}
        </Card>
      </div>

      <Modal
        isOpen={isModalOpen}
        title="Confirmar reserva de brinde"
        confirmLabel="Confirmar reserva"
        cancelLabel="Cancelar"
        onConfirm={handleConfirmModal}
        onCancel={() => setIsModalOpen(false)}
      >
        <p>
          Deseja utilizar <strong>B$ 30</strong> do seu saldo disponível para
          reservar o brinde <strong>Ecobag Leitor Nina Silva</strong> para
          retirada presencial no balcão?
        </p>
      </Modal>
    </div>
  );
}

export default App;
