import { useId, useMemo, useState } from 'react';
import { FilterX, Search } from 'lucide-react';
import type { Book } from '../../types/library';
import { BookCard } from '../ui/BookCard';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { Input } from '../ui/Input';

// Propriedades do Catálogo de Livros: recebe a lista de exemplares disponíveis/emprestados/reservados.
export interface BookCatalogProps {
  books: Book[];
}

/**
 * Tela 2: Catálogo do Acervo com busca textual por título/autor,
 * filtro por categoria e status, e listagem utilizando o componente BookCard retrátil.
 */
export function BookCatalog({ books }: BookCatalogProps) {
  // Estados de busca e filtragem do catálogo.
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');

  const categorySelectId = useId();
  const statusSelectId = useId();

  // Extrai categorias únicas em ordem alfabética a partir da lista de livros.
  const categories = useMemo(() => {
    const unique = Array.from(new Set(books.map((book) => book.category)));
    return unique.sort((first, second) => first.localeCompare(second, 'pt-BR'));
  }, [books]);

  // Filtra os livros combinando termo de busca (título ou autor), categoria e status.
  const filteredBooks = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();

    return books.filter((book) => {
      const matchesQuery =
        normalizedQuery.length === 0 ||
        book.title.toLowerCase().includes(normalizedQuery) ||
        book.author.toLowerCase().includes(normalizedQuery) ||
        book.tombo.toLowerCase().includes(normalizedQuery);

      const matchesCategory =
        selectedCategory === 'all' || book.category === selectedCategory;

      const matchesStatus =
        selectedStatus === 'all' || book.status === selectedStatus;

      return matchesQuery && matchesCategory && matchesStatus;
    });
  }, [books, searchQuery, selectedCategory, selectedStatus]);

  const hasActiveFilters =
    searchQuery.trim().length > 0 ||
    selectedCategory !== 'all' ||
    selectedStatus !== 'all';

  function handleResetFilters() {
    setSearchQuery('');
    setSelectedCategory('all');
    setSelectedStatus('all');
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-primary-dark">
          Catálogo do Acervo
        </h1>
        <p className="text-sm text-slate-600 mt-0.5">
          Consulte os exemplares da Biblioteca &ldquo;Nina Silva&rdquo;. Toque
          em um livro ou em &ldquo;Ver sinopse&rdquo; para expandir os detalhes.
        </p>
      </div>

      {/* Painel de Busca e Filtros com <label> explícitos */}
      <Card as="section">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
          <div className="md:col-span-6">
            <Input
              label="Buscar por título, autor ou tombo"
              type="search"
              placeholder="Ex.: Carolina Maria de Jesus, Dom Casmurro..."
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
            />
          </div>

          <div className="md:col-span-3 flex flex-col gap-1.5">
            <label
              htmlFor={categorySelectId}
              className="text-sm font-semibold text-slate-900"
            >
              Categoria
            </label>
            <select
              id={categorySelectId}
              value={selectedCategory}
              onChange={(event) => setSelectedCategory(event.target.value)}
              className="w-full min-h-[44px] rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 hover:border-accent focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/30"
            >
              <option value="all">Todas as categorias</option>
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3 flex flex-col gap-1.5">
            <label
              htmlFor={statusSelectId}
              className="text-sm font-semibold text-slate-900"
            >
              Disponibilidade
            </label>
            <select
              id={statusSelectId}
              value={selectedStatus}
              onChange={(event) => setSelectedStatus(event.target.value)}
              className="w-full min-h-[44px] rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 hover:border-accent focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/30"
            >
              <option value="all">Todos os status</option>
              <option value="available">Disponível</option>
              <option value="borrowed">Emprestado</option>
              <option value="reserved">Reservado</option>
            </select>
          </div>
        </div>

        {/* Resumo de resultados e botão para limpar filtros */}
        <div className="mt-4 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
          <p
            aria-live="polite"
            className="text-xs sm:text-sm font-medium text-slate-600 inline-flex items-center gap-1.5"
          >
            <Search size={15} aria-hidden="true" className="text-primary" />
            <span>
              Exibindo <strong>{filteredBooks.length}</strong> de{' '}
              <strong>{books.length}</strong> exemplares
            </span>
          </p>

          {hasActiveFilters && (
            <Button
              type="button"
              variant="ghost"
              onClick={handleResetFilters}
            >
              <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm">
                <FilterX size={16} aria-hidden="true" />
                <span>Limpar filtros</span>
              </span>
            </Button>
          )}
        </div>
      </Card>

      {/* Listagem de Livros com BookCard */}
      {filteredBooks.length === 0 ? (
        <Card className="text-center py-8">
          <p className="text-base font-bold text-slate-800">
            Nenhum livro encontrado para os filtros selecionados.
          </p>
          <p className="text-sm text-slate-600 mt-1 mb-4">
            Tente buscar por outro termo ou redefinir os filtros de categoria e
            disponibilidade.
          </p>
          <Button
            type="button"
            variant="secondary"
            onClick={handleResetFilters}
          >
            Ver todos os livros
          </Button>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
          {filteredBooks.map((book) => (
            <BookCard key={book.id} book={book} />
          ))}
        </div>
      )}
    </div>
  );
}
