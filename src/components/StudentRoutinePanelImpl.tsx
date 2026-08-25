import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';

import type { Profile } from '../types/auth';
import type { Student } from '../types/student';

type TodoFilter = 'all' | 'open' | 'done';

type TodoItem = {
  id: string;
  title: string;
  note: string;
  done: boolean;
  createdAt: string;
  doneAt: string | null;
};

type RoutineState = {
  todos: TodoItem[];
  updatedAt: string;
};

type StudentRoutinePanelProps = {
  student: Student;
  profile: Profile;
};

const ROUTINE_STORAGE_PREFIX = '@consultoria:routine';

function createTodoId() {
  return `todo_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

function normalizeRoutineState(raw: unknown): RoutineState {
  const parsed = raw && typeof raw === 'object' && !Array.isArray(raw) ? (raw as Partial<RoutineState>) : {};
  const todos = Array.isArray(parsed.todos)
    ? parsed.todos
        .map((item) => {
          if (!item || typeof item !== 'object') {
            return null;
          }

          const entry = item as Partial<TodoItem>;
          return {
            id: entry.id ?? createTodoId(),
            title: entry.title?.trim() ?? '',
            note: entry.note?.trim() ?? '',
            done: Boolean(entry.done),
            createdAt: entry.createdAt ?? new Date().toISOString(),
            doneAt: entry.done ? entry.doneAt ?? new Date().toISOString() : null,
          } satisfies TodoItem;
        })
        .filter((item): item is TodoItem => Boolean(item && item.title.length))
    : [];

  return {
    todos,
    updatedAt: parsed.updatedAt ?? new Date().toISOString(),
  };
}

function formatDateLabel(value: string | null) {
  if (!value) {
    return null;
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return null;
  }

  return date.toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
  });
}

export function StudentRoutinePanel({ student }: StudentRoutinePanelProps) {
  const storageKey = `${ROUTINE_STORAGE_PREFIX}:${student.consultancy_id}:${student.id}`;

  const [loaded, setLoaded] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [routine, setRoutine] = useState<RoutineState>({ todos: [], updatedAt: new Date().toISOString() });
  const [title, setTitle] = useState('');
  const [note, setNote] = useState('');
  const [filter, setFilter] = useState<TodoFilter>('open');

  useEffect(() => {
    let active = true;

    const loadRoutine = async () => {
      setLoaded(false);
      setErrorMessage(null);

      try {
        const raw = await AsyncStorage.getItem(storageKey);
        if (!active) {
          return;
        }

        const parsed = raw ? JSON.parse(raw) : null;
        setRoutine(normalizeRoutineState(parsed));
      } catch {
        if (active) {
          setErrorMessage('Nao foi possivel carregar a lista de rotina.');
        }
      } finally {
        if (active) {
          setLoaded(true);
        }
      }
    };

    void loadRoutine();

    return () => {
      active = false;
    };
  }, [storageKey]);

  useEffect(() => {
    if (!loaded) {
      return;
    }

    setSaving(true);
    AsyncStorage.setItem(storageKey, JSON.stringify(routine))
      .catch(() => {
        setErrorMessage('Nao foi possivel salvar a lista de rotina.');
      })
      .finally(() => {
        setSaving(false);
      });
  }, [loaded, routine, storageKey]);

  const visibleTodos = useMemo(() => {
    if (filter === 'done') {
      return routine.todos.filter((item) => item.done);
    }

    if (filter === 'open') {
      return routine.todos.filter((item) => !item.done);
    }

    return routine.todos;
  }, [filter, routine.todos]);

  const openCount = routine.todos.filter((item) => !item.done).length;
  const doneCount = routine.todos.filter((item) => item.done).length;

  const handleAddTodo = () => {
    const trimmedTitle = title.trim();
    const trimmedNote = note.trim();

    if (!trimmedTitle) {
      setErrorMessage('Digite pelo menos o titulo da tarefa.');
      return;
    }

    setErrorMessage(null);
    setRoutine((current) => ({
      todos: [
        {
          id: createTodoId(),
          title: trimmedTitle,
          note: trimmedNote,
          done: false,
          createdAt: new Date().toISOString(),
          doneAt: null,
        },
        ...current.todos,
      ],
      updatedAt: new Date().toISOString(),
    }));
    setTitle('');
    setNote('');
    setFilter('open');
  };

  const toggleTodo = (todoId: string) => {
    setRoutine((current) => ({
      todos: current.todos.map((item) =>
        item.id === todoId
          ? {
              ...item,
              done: !item.done,
              doneAt: !item.done ? new Date().toISOString() : null,
            }
          : item,
      ),
      updatedAt: new Date().toISOString(),
    }));
  };

  const removeTodo = (todoId: string) => {
    setRoutine((current) => ({
      todos: current.todos.filter((item) => item.id !== todoId),
      updatedAt: new Date().toISOString(),
    }));
  };

  if (!loaded) {
    return (
      <View style={styles.loadingWrap}>
        <ActivityIndicator size="small" color="#9CF02E" />
        <Text style={styles.loadingText}>Carregando rotina do aluno...</Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <LinearGradient colors={['rgba(156, 240, 46, 0.16)', 'rgba(11, 18, 12, 0.94)']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.heroCard}>
        <View style={styles.heroTop}>
          <View style={styles.heroIcon}>
            <MaterialCommunityIcons name="clipboard-check-outline" size={20} color="#061007" />
          </View>
          <View style={styles.heroCopy}>
            <Text style={styles.kicker}>ROTINA DO ALUNO</Text>
            <Text style={styles.heroTitle}>Checklist simples para o dia</Text>
            <Text style={styles.heroText}>Crie tarefas, acompanhe o que falta e marque quando concluir.</Text>
          </View>
        </View>

        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{openCount}</Text>
            <Text style={styles.statLabel}>Pendentes</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{doneCount}</Text>
            <Text style={styles.statLabel}>Concluidas</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{routine.todos.length}</Text>
            <Text style={styles.statLabel}>Total</Text>
          </View>
        </View>
      </LinearGradient>

      <View style={styles.composerCard}>
        <Text style={styles.sectionTitle}>Adicionar tarefa</Text>
        <TextInput
          value={title}
          onChangeText={setTitle}
          placeholder="Ex.: enviar check-in, beber agua, fazer cardio"
          placeholderTextColor="rgba(220, 244, 200, 0.34)"
          style={styles.input}
        />
        <TextInput
          value={note}
          onChangeText={setNote}
          placeholder="Observacao opcional"
          placeholderTextColor="rgba(220, 244, 200, 0.34)"
          multiline
          style={[styles.input, styles.noteInput]}
        />
        <Pressable onPress={handleAddTodo} style={({ pressed }) => [styles.addButton, pressed && styles.pressed]}>
          <Feather name="plus" size={16} color="#061007" />
          <Text style={styles.addButtonText}>Adicionar na lista</Text>
        </Pressable>
      </View>

      <View style={styles.filterRow}>
        {([
          { id: 'open', label: 'Pendentes' },
          { id: 'done', label: 'Concluidas' },
          { id: 'all', label: 'Todas' },
        ] as Array<{ id: TodoFilter; label: string }>).map((item) => (
          <Pressable
            key={item.id}
            onPress={() => setFilter(item.id)}
            style={({ pressed }) => [styles.filterChip, filter === item.id && styles.filterChipActive, pressed && styles.pressed]}
          >
            <Text style={[styles.filterChipText, filter === item.id && styles.filterChipTextActive]}>{item.label}</Text>
          </Pressable>
        ))}
      </View>

      {errorMessage ? (
        <View style={styles.messageCard}>
          <Feather name="alert-circle" size={15} color="#FCA5A5" />
          <Text style={styles.messageText}>{errorMessage}</Text>
        </View>
      ) : null}

      {saving ? (
        <View style={styles.messageCard}>
          <ActivityIndicator size="small" color="#9CF02E" />
          <Text style={styles.messageText}>Salvando lista...</Text>
        </View>
      ) : null}

      <View style={styles.listWrap}>
        {visibleTodos.length ? (
          visibleTodos.map((item) => (
            <View key={item.id} style={[styles.todoCard, item.done && styles.todoCardDone]}>
              <Pressable onPress={() => toggleTodo(item.id)} style={({ pressed }) => [styles.todoMain, pressed && styles.pressed]}>
                <View style={[styles.checkCircle, item.done && styles.checkCircleDone]}>
                  <Feather name={item.done ? 'check' : 'circle'} size={14} color={item.done ? '#061007' : '#9CF02E'} />
                </View>
                <View style={styles.todoCopy}>
                  <Text style={[styles.todoTitle, item.done && styles.todoTitleDone]}>{item.title}</Text>
                  {item.note ? <Text style={styles.todoNote}>{item.note}</Text> : null}
                  <Text style={styles.todoMeta}>
                    Criada em {formatDateLabel(item.createdAt) ?? '--'}
                    {item.doneAt ? ` · Concluida em ${formatDateLabel(item.doneAt) ?? '--'}` : ''}
                  </Text>
                </View>
              </Pressable>
              <Pressable onPress={() => removeTodo(item.id)} style={({ pressed }) => [styles.deleteButton, pressed && styles.pressed]}>
                <Feather name="trash-2" size={14} color="#FCA5A5" />
              </Pressable>
            </View>
          ))
        ) : (
          <View style={styles.emptyCard}>
            <MaterialCommunityIcons name="clipboard-text-clock-outline" size={24} color="#9CF02E" />
            <Text style={styles.emptyTitle}>Nenhuma tarefa nessa lista</Text>
            <Text style={styles.emptyText}>Adicione itens simples do dia a dia para o aluno acompanhar sem complicacao.</Text>
          </View>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingBottom: 140,
    gap: 14,
  },
  loadingWrap: {
    minHeight: 240,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  loadingText: {
    color: 'rgba(220, 244, 200, 0.72)',
    fontSize: 13,
    fontFamily: 'Sora_600SemiBold',
  },
  heroCard: {
    gap: 14,
    padding: 16,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(156, 240, 46, 0.16)',
    overflow: 'hidden',
  },
  heroTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  heroIcon: {
    width: 42,
    height: 42,
    borderRadius: 15,
    backgroundColor: '#9CF02E',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroCopy: {
    flex: 1,
    gap: 4,
  },
  kicker: {
    color: '#9CF02E',
    fontSize: 10,
    fontFamily: 'Sora_800ExtraBold',
    letterSpacing: 1,
  },
  heroTitle: {
    color: '#F4FFE8',
    fontSize: 20,
    fontFamily: 'Sora_800ExtraBold',
  },
  heroText: {
    color: 'rgba(220, 244, 200, 0.72)',
    fontSize: 12,
    lineHeight: 18,
    fontFamily: 'Sora_500Medium',
  },
  statsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  statCard: {
    flexGrow: 1,
    minWidth: 92,
    padding: 12,
    borderRadius: 16,
    backgroundColor: 'rgba(6, 16, 7, 0.42)',
    borderWidth: 1,
    borderColor: 'rgba(156, 240, 46, 0.12)',
    gap: 4,
  },
  statValue: {
    color: '#F4FFE8',
    fontSize: 18,
    fontFamily: 'Sora_800ExtraBold',
  },
  statLabel: {
    color: 'rgba(220, 244, 200, 0.62)',
    fontSize: 11,
    fontFamily: 'Sora_600SemiBold',
  },
  composerCard: {
    gap: 10,
    padding: 14,
    borderRadius: 20,
    backgroundColor: 'rgba(10, 16, 11, 0.92)',
    borderWidth: 1,
    borderColor: 'rgba(156, 240, 46, 0.12)',
  },
  sectionTitle: {
    color: '#F4FFE8',
    fontSize: 15,
    fontFamily: 'Sora_800ExtraBold',
  },
  input: {
    minHeight: 44,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(156, 240, 46, 0.16)',
    backgroundColor: 'rgba(16, 23, 16, 0.88)',
    color: '#F4FFE8',
    fontSize: 13,
    fontFamily: 'Sora_600SemiBold',
  },
  noteInput: {
    minHeight: 76,
    textAlignVertical: 'top',
  },
  addButton: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: 14,
    backgroundColor: '#9CF02E',
  },
  addButtonText: {
    color: '#061007',
    fontSize: 12,
    fontFamily: 'Sora_800ExtraBold',
  },
  filterRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  filterChip: {
    minHeight: 34,
    paddingHorizontal: 12,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(156, 240, 46, 0.14)',
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
  },
  filterChipActive: {
    backgroundColor: '#9CF02E',
    borderColor: '#9CF02E',
  },
  filterChipText: {
    color: '#DCF4C8',
    fontSize: 11,
    fontFamily: 'Sora_800ExtraBold',
  },
  filterChipTextActive: {
    color: '#061007',
  },
  messageCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(156, 240, 46, 0.12)',
    backgroundColor: 'rgba(10, 16, 11, 0.9)',
  },
  messageText: {
    flex: 1,
    color: 'rgba(220, 244, 200, 0.74)',
    fontSize: 12,
    fontFamily: 'Sora_600SemiBold',
  },
  listWrap: {
    gap: 10,
  },
  todoCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    padding: 12,
    borderRadius: 18,
    backgroundColor: 'rgba(10, 16, 11, 0.92)',
    borderWidth: 1,
    borderColor: 'rgba(156, 240, 46, 0.1)',
  },
  todoCardDone: {
    opacity: 0.78,
  },
  todoMain: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  checkCircle: {
    width: 28,
    height: 28,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(156, 240, 46, 0.18)',
    backgroundColor: 'rgba(156, 240, 46, 0.06)',
  },
  checkCircleDone: {
    backgroundColor: '#9CF02E',
    borderColor: '#9CF02E',
  },
  todoCopy: {
    flex: 1,
    gap: 4,
  },
  todoTitle: {
    color: '#F4FFE8',
    fontSize: 13,
    fontFamily: 'Sora_800ExtraBold',
  },
  todoTitleDone: {
    textDecorationLine: 'line-through',
    color: 'rgba(220, 244, 200, 0.62)',
  },
  todoNote: {
    color: 'rgba(220, 244, 200, 0.78)',
    fontSize: 12,
    lineHeight: 18,
    fontFamily: 'Sora_500Medium',
  },
  todoMeta: {
    color: 'rgba(220, 244, 200, 0.5)',
    fontSize: 10,
    fontFamily: 'Sora_600SemiBold',
  },
  deleteButton: {
    width: 34,
    height: 34,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(127, 29, 29, 0.2)',
    borderWidth: 1,
    borderColor: 'rgba(252, 165, 165, 0.16)',
  },
  emptyCard: {
    alignItems: 'center',
    gap: 8,
    padding: 18,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(156, 240, 46, 0.1)',
    backgroundColor: 'rgba(10, 16, 11, 0.88)',
  },
  emptyTitle: {
    color: '#F4FFE8',
    fontSize: 14,
    fontFamily: 'Sora_800ExtraBold',
  },
  emptyText: {
    color: 'rgba(220, 244, 200, 0.64)',
    fontSize: 12,
    lineHeight: 18,
    textAlign: 'center',
    fontFamily: 'Sora_500Medium',
  },
  pressed: {
    opacity: 0.82,
  },
});
