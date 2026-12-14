import { useId, useMemo, useRef, useState } from 'react';
import type React from 'react';
import {
  BookPlus,
  CheckCircle2,
  Edit3,
  Library,
  Search,
  Trash2,
} from 'lucide-react';
import type { Book } from '../../types/library';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { ImagePicker } from '../ui/ImagePicker';
import { Input } from '../ui/Input';
import { Modal } from '../ui/Modal';
import { Select, type SelectOption } from '../ui/Select';
import { Textarea } from '../ui/Textarea';

// Dados editáveis de um livro no formulário de cadastro e atualização do acervo.
export interface BookFormValues {
  tombo: string;
  classificationCode: string;
  title: string;
  author: string;
  category: string;
  synopsis: string;
  status: Book['status'];
  coverUrl: string;
}

// Propriedades da aba Acervo (CRUD de Livros) do Painel da Biblioteca.
export interface BookCatalogManagerProps {
  books: Book[];
  onCreateBook: (values: BookFormValues) => void;
  onUpdateBook: (bookId: string, values: BookFormValues) => void;
  onDeleteBook: (bookId: string) => void;
}

const BOOK_STATUS_LABELS: Record<Book['status'], string> = {
  available: 'Disponível',
  borrowed: 'Emprestado',
  reserved: 'Reservado',
};

const BOOK_STATUS_OPTIONS: SelectOption[] = [
  { value: 'available', label: 'Disponível' },
  { value: 'borrowed', label: 'Emprestado' },
  { value: 'reserved', label: 'Reservado' },
];

const EMPTY_FORM: BookFormValues = {
  tombo: '',
  classificationCode: '',
  title: '',
  author: '',
  category: '',
  synopsis: '',
  status: 'available',
  coverUrl: '',
};

/**
 * Aba 4 do Admin: Gestão Completa do Acervo (Criar, Listar/Buscar, Editar e Excluir com Modal).
 */
export function BookCatalogManager({
  books,
  onCreateBook,
  onUpdateBook,
  onDeleteBook,
}: BookCatalogManagerProps) {
  // Estados de busca, edição, formulário e modal de exclusão.
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [editingBookId, setEditingBookId] = useState<string | null>(null);
  const [formValues, setFormValues] = useState<BookFormValues>(EMPTY_FORM);
  const [attemptedSubmit, setAttemptedSubmit] = useState<boolean>(false);
  const [bookPendingDelete, setBookPendingDelete] = useState<Book | null>(null);
  const [feedbackMessage, setFeedbackMessage] = useState<string>('');

  const statusSelectId = useId();
  const formHeadingRef = useRef<HTMLHeadingElement>(null);

  // Filtra os livros do acervo por título, autor ou número de tombo.
  const filteredBooks = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) {
      return books;
    }
    return books.filter(
      (book) =>
        book.title.toLowerCase().includes(query) ||
        book.author.toLowerCase().includes(query) ||
        book.tombo.toLowerCase().includes(query),
    );
  }, [books, searchQuery]);

  function handleFieldChange<K extends keyof BookFormValues>(
    field: K,
    value: BookFormValues[K],
  ) {
    setFormValues((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  function handleStartEdit(book: Book) {
    setEditingBookId(book.id);
    setAttemptedSubmit(false);
    setFormValues({
      tombo: book.tombo,
      classificationCode: book.classificationCode,
      title: book.title,
      author: book.author,
      category: book.category,
      synopsis: book.synopsis,
      status: book.status,
      coverUrl: book.coverUrl ?? '',
    });
    formHeadingRef.current?.scrollIntoView({ behavior: 'smooth' });
    formHeadingRef.current?.focus();
  }

  function handleCancelEdit() {
    setEditingBookId(null);
    setAttemptedSubmit(false);
    setFormValues(EMPTY_FORM);
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAttemptedSubmit(true);

    const isFormValid =
      formValues.tombo.trim().length > 0 &&
      formValues.classificationCode.trim().length > 0 &&
      formValues.title.trim().length > 0 &&
      formValues.author.trim().length > 0 &&
      formValues.category.trim().length > 0 &&
      formValues.synopsis.trim().length > 0;

    if (!isFormValid) {
      return;
    }

    const sanitizedValues: BookFormValues = {
      tombo: formValues.tombo.trim(),
      classificationCode: formValues.classificationCode.trim(),
      title: formValues.title.trim(),
      author: formValues.author.trim(),
      category: formValues.category.trim(),
      synopsis: formValues.synopsis.trim(),
      status: formValues.status,
      coverUrl: formValues.coverUrl.trim(),
    };

    if (editingBookId) {
      onUpdateBook(editingBookId, sanitizedValues);
      setFeedbackMessage(
        `Dados do livro "${sanitizedValues.title}" atualizados com sucesso!`,
      );
    } else {
      onCreateBook(sanitizedValues);
      setFeedbackMessage(
        `Novo exemplar "${sanitizedValues.title}" (Tombo ${sanitizedValues.tombo}) cadastrado no acervo!`,
      );
    }

    setEditingBookId(null);
    setAttemptedSubmit(false);
    setFormValues(EMPTY_FORM);
  }

  function handleConfirmDelete() {
    if (!bookPendingDelete) {
      return;
    }
    const deletedTitle = bookPendingDelete.title;
    if (editingBookId === bookPendingDelete.id) {
      handleCancelEdit();
    }
    onDeleteBook(bookPendingDelete.id);
    setFeedbackMessage(
      `Exemplar "${deletedTitle}" removido do catálogo com sucesso.`,
    );
    setBookPendingDelete(null);
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-primary-dark">
          Gestão do Acervo de Livros
        </h1>
        <p className="text-sm text-slate-600 mt-0.5">
          Cadastre novos exemplares, edite informações bibliográficas ou remova
          itens do catálogo comunitário.
        </p>
      </div>

      {/* Feedback acessível */}
      {feedbackMessage && (
        <div
          role="status"
          aria-live="polite"
          className="bg-emerald-50 border border-emerald-300 rounded-lg p-3.5 flex items-center gap-2.5 text-sm font-semibold text-emerald-950"
        >
          <CheckCircle2
            size={20}
            aria-hidden="true"
            className="text-emerald-700 shrink-0"
          />
          <span>{feedbackMessage}</span>
        </div>
      )}

      {/* Formulário de Cadastro / Edição */}
      <Card
        as="section"
        className={editingBookId ? 'border-2 border-primary' : ''}
      >
        <div className="flex items-center justify-between gap-2 mb-4">
          <h2
            ref={formHeadingRef}
            tabIndex={-1}
            className="text-lg font-bold text-primary-dark flex items-center gap-2 focus:outline-none"
          >
            {editingBookId ? (
              <>
                <Edit3 size={20} aria-hidden="true" className="text-primary" />
                <span>Editando Exemplar Selecionado</span>
              </>
            ) : (
              <>
                <BookPlus
                  size={20}
                  aria-hidden="true"
                  className="text-primary"
                />
                <span>Cadastrar Novo Livro no Acervo</span>
              </>
            )}
          </h2>
        </div>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="flex flex-col gap-4"
        >
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
            <div className="md:col-span-3">
              <Input
                label="Número de Tombo"
                placeholder="Ex.: 42403"
                required
                value={formValues.tombo}
                onChange={(event) =>
                  handleFieldChange('tombo', event.target.value)
                }
                error={
                  attemptedSubmit && !formValues.tombo.trim()
                    ? 'Informe o número de tombo.'
                    : undefined
                }
              />
            </div>

            <div className="md:col-span-3">
              <Input
                label="Classificação"
                placeholder="Ex.: 869.93"
                required
                value={formValues.classificationCode}
                onChange={(event) =>
                  handleFieldChange('classificationCode', event.target.value)
                }
                error={
                  attemptedSubmit && !formValues.classificationCode.trim()
                    ? 'Informe a classificação.'
                    : undefined
                }
              />
            </div>

            <div className="md:col-span-3">
              <Input
                label="Categoria"
                placeholder="Ex.: Romance"
                required
                value={formValues.category}
                onChange={(event) =>
                  handleFieldChange('category', event.target.value)
                }
                error={
                  attemptedSubmit && !formValues.category.trim()
                    ? 'Informe a categoria.'
                    : undefined
                }
              />
            </div>

            <div className="md:col-span-3">
              <Select
                id={statusSelectId}
                label="Status do exemplar"
                options={BOOK_STATUS_OPTIONS}
                value={formValues.status}
                onChange={(nextValue) =>
                  handleFieldChange('status', nextValue as Book['status'])
                }
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-end">
            <Input
              label="Título do livro"
              placeholder="Ex.: Memórias Póstumas de Brás Cubas"
              required
              value={formValues.title}
              onChange={(event) =>
                handleFieldChange('title', event.target.value)
              }
              error={
                attemptedSubmit && !formValues.title.trim()
                  ? 'Informe o título do livro.'
                  : undefined
              }
            />

            <Input
              label="Autor(a)"
              placeholder="Ex.: Machado de Assis"
              required
              value={formValues.author}
              onChange={(event) =>
                handleFieldChange('author', event.target.value)
              }
              error={
                attemptedSubmit && !formValues.author.trim()
                  ? 'Informe o(a) autor(a).'
                  : undefined
              }
            />
          </div>

          <Textarea
            label="Sinopse do exemplar"
            rows={3}
            placeholder="Resumo da obra para exibição no card retrátil do catálogo..."
            required
            value={formValues.synopsis}
            onChange={(event) =>
              handleFieldChange('synopsis', event.target.value)
            }
            error={
              attemptedSubmit && !formValues.synopsis.trim()
                ? 'Informe a sinopse do livro.'
                : undefined
            }
          />

          <ImagePicker
            label="Capa do livro"
            aspectRatio="2/3"
            value={formValues.coverUrl}
            onChange={(nextUrl) => handleFieldChange('coverUrl', nextUrl)}
            previewAlt={
              formValues.title
                ? `Pré-visualização da capa do livro ${formValues.title}`
                : 'Pré-visualização da capa do livro'
            }
          />

          <div className="flex flex-col md:flex-row md:justify-end gap-2.5 pt-1">
            {editingBookId && (
              <Button
                type="button"
                variant="secondary"
                onClick={handleCancelEdit}
                className="w-full md:w-auto"
              >
                Cancelar edição
              </Button>
            )}
            <Button
              type="submit"
              variant="primary"
              className="w-full md:w-auto"
            >
              {editingBookId ? 'Salvar alterações' : 'Cadastrar livro'}
            </Button>
          </div>
        </form>
      </Card>

      {/* Busca Rápida e Listagem de Livros do Acervo */}
      <Card as="section" className="flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div className="flex-1">
            <Input
              label="Busca rápida no acervo (título, autor ou tombo)"
              type="search"
              placeholder="Digite para localizar um exemplar..."
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
            />
          </div>
          <p
            aria-live="polite"
            className="text-xs sm:text-sm font-medium text-slate-600 inline-flex items-center gap-1.5 pb-1"
          >
            <Search size={15} aria-hidden="true" className="text-primary" />
            <span>
              <strong>{filteredBooks.length}</strong> de{' '}
              <strong>{books.length}</strong> livros
            </span>
          </p>
        </div>

        {filteredBooks.length === 0 ? (
          <p className="text-sm text-slate-600 py-4 text-center">
            Nenhum exemplar encontrado para o termo pesquisado.
          </p>
        ) : (
          <ul
            aria-label="Exemplares cadastrados no acervo"
            className="divide-y divide-slate-200"
          >
            {filteredBooks.map((book) => (
              <li
                key={book.id}
                className="py-3.5 first:pt-0 last:pb-0 flex flex-col md:flex-row md:items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 bg-neutral px-2 py-0.5 rounded border border-slate-200">
                      <Library size={12} aria-hidden="true" />
                      <span>
                        Tombo {book.tombo} • Class. {book.classificationCode} •{' '}
                        {book.category}
                      </span>
                    </span>
                    <Badge status={book.status}>
                      {BOOK_STATUS_LABELS[book.status]}
                    </Badge>
                  </div>

                  <p className="text-sm sm:text-base font-bold text-slate-900">
                    {book.title}
                  </p>
                  <p className="text-xs sm:text-sm text-slate-600">
                    {book.author}
                  </p>
                </div>

                <div className="flex flex-col md:flex-row items-stretch md:items-center gap-2 shrink-0 w-full md:w-auto">
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => handleStartEdit(book)}
                    aria-label={`Editar livro ${book.title}`}
                    className="w-full md:w-auto"
                  >
                    <span className="inline-flex items-center justify-center gap-1.5 text-xs sm:text-sm">
                      <Edit3 size={15} aria-hidden="true" />
                      <span>Editar</span>
                    </span>
                  </Button>

                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => setBookPendingDelete(book)}
                    aria-label={`Excluir livro ${book.title}`}
                    className="w-full md:w-auto"
                  >
                    <span className="inline-flex items-center justify-center gap-1.5 text-xs sm:text-sm text-red-700">
                      <Trash2 size={15} aria-hidden="true" />
                      <span>Excluir</span>
                    </span>
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>

      {/* Modal acessível de confirmação de exclusão */}
      <Modal
        isOpen={Boolean(bookPendingDelete)}
        title="Excluir exemplar do acervo"
        confirmLabel="Sim, excluir livro"
        cancelLabel="Cancelar"
        onConfirm={handleConfirmDelete}
        onCancel={() => setBookPendingDelete(null)}
      >
        {bookPendingDelete && (
          <p>
            Tem certeza de que deseja excluir permanentemente o exemplar{' '}
            <strong>{bookPendingDelete.title}</strong> (Tombo{' '}
            <strong>{bookPendingDelete.tombo}</strong>) do catálogo da
            biblioteca?
          </p>
        )}
      </Modal>
    </div>
  );
}
