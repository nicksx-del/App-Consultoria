import { Pressable, SafeAreaView, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';

type DesignTestScreenProps = {
  onBack: () => void;
};

const showcaseTags = ['Hero', 'Cards', 'Inputs', 'Badges', 'Charts', 'Spacing'];

const metrics = [
  { label: 'Retenção', value: '92%' },
  { label: 'Conversão', value: '+18%' },
  { label: 'Tempo médio', value: '4m 12s' },
];

const notes = [
  'Teste de contraste com fundo escuro e blocos verdes',
  'Botões com estados diferentes para hover, toque e foco',
  'Cartões com sombras, bordas e profundidade variável',
];

function MetricCard({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.metricCard}>
      <Text style={styles.metricValue}>{value}</Text>
      <Text style={styles.metricLabel}>{label}</Text>
    </View>
  );
}

function SectionTitle({ eyebrow, title, description }: { eyebrow: string; title: string; description: string }) {
  return (
    <View style={styles.sectionHeader}>
      <Text style={styles.eyebrow}>{eyebrow}</Text>
      <Text style={styles.sectionTitle}>{title}</Text>
      <Text style={styles.sectionDescription}>{description}</Text>
    </View>
  );
}

export function DesignTestScreen({ onBack }: DesignTestScreenProps) {
  return (
    <SafeAreaView style={styles.safeArea}>
      <LinearGradient
        colors={['#050705', '#09110A', '#060806']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.background}
      >
        <View style={styles.glowTop} />
        <View style={styles.glowBottom} />

        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <View style={styles.topBar}>
            <View style={styles.brandPill}>
              <View style={styles.brandDot} />
              <Text style={styles.brandText}>Design test page</Text>
            </View>

            <Pressable onPress={onBack} style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}>
              <Feather name="arrow-left" size={16} color="#F3F7EF" />
              <Text style={styles.backButtonText}>Voltar</Text>
            </Pressable>
          </View>

          <View style={styles.heroCard}>
            <LinearGradient
              colors={['rgba(156, 240, 46, 0.18)', 'rgba(88, 233, 118, 0.08)', 'rgba(8, 10, 8, 0.96)']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={StyleSheet.absoluteFillObject}
            />
            <View style={styles.heroContent}>
              <View style={styles.heroBadge}>
                <MaterialCommunityIcons name="palette-swatch-outline" size={16} color="#9CF02E" />
                <Text style={styles.heroBadgeText}>Tela de validação visual</Text>
              </View>

              <Text style={styles.heroTitle}>Uma página para testar design, ritmo e personalidade</Text>
              <Text style={styles.heroSubtitle}>
                Este layout foi montado para servir como laboratório visual. Use para avaliar tipografia, cards,
                botões, espaçamento, sombras, fundos e componentes de apoio sem mexer no fluxo real do produto.
              </Text>

              <View style={styles.tagRow}>
                {showcaseTags.map((tag) => (
                  <View key={tag} style={styles.tag}>
                    <Text style={styles.tagText}>{tag}</Text>
                  </View>
                ))}
              </View>
            </View>

            <View style={styles.heroStats}>
              {metrics.map((item) => (
                <MetricCard key={item.label} label={item.label} value={item.value} />
              ))}
            </View>
          </View>

          <View style={styles.grid}>
            <View style={styles.mainColumn}>
              <SectionTitle
                eyebrow="Componentes"
                title="Blocos para testar comportamento visual"
                description="Cada card abaixo destaca uma parte diferente do sistema para facilitar a revisão de estilo."
              />

              <View style={styles.cardRow}>
                <View style={styles.featureCard}>
                  <MaterialCommunityIcons name="gesture-tap-button" size={24} color="#9CF02E" />
                  <Text style={styles.featureTitle}>Botões</Text>
                  <Text style={styles.featureText}>Primário, secundário e ghost com contraste forte.</Text>
                </View>

                <View style={styles.featureCard}>
                  <MaterialCommunityIcons name="card-text-outline" size={24} color="#9CF02E" />
                  <Text style={styles.featureTitle}>Cards</Text>
                  <Text style={styles.featureText}>Bordas, sombra e profundidade em camadas.</Text>
                </View>

                <View style={styles.featureCard}>
                  <MaterialCommunityIcons name="chart-box-outline" size={24} color="#9CF02E" />
                  <Text style={styles.featureTitle}>Dados</Text>
                  <Text style={styles.featureText}>Indicadores rápidos para leitura em segundos.</Text>
                </View>
              </View>

              <View style={styles.dualPanel}>
                <View style={styles.panel}>
                  <Text style={styles.panelLabel}>Form preview</Text>
                  <Text style={styles.panelTitle}>Campos de teste</Text>
                  <TextInput placeholder="Nome da consultoria" placeholderTextColor="rgba(234,248,228,0.38)" style={styles.input} />
                  <TextInput placeholder="WhatsApp" placeholderTextColor="rgba(234,248,228,0.38)" style={styles.input} />
                  <TextInput
                    placeholder="Mensagem longa para verificar quebra de linha e densidade visual"
                    placeholderTextColor="rgba(234,248,228,0.38)"
                    style={[styles.input, styles.textArea]}
                    multiline
                  />
                  <View style={styles.actionRow}>
                    <Pressable style={({ pressed }) => [styles.primaryButton, pressed && styles.pressed]}>
                      <Text style={styles.primaryButtonText}>Salvar rascunho</Text>
                    </Pressable>
                    <Pressable style={({ pressed }) => [styles.secondaryButton, pressed && styles.pressed]}>
                      <Text style={styles.secondaryButtonText}>Cancelar</Text>
                    </Pressable>
                  </View>
                </View>

                <View style={styles.panel}>
                  <Text style={styles.panelLabel}>Checklist</Text>
                  <Text style={styles.panelTitle}>Coisas para observar</Text>
                  <View style={styles.noteList}>
                    {notes.map((note) => (
                      <View key={note} style={styles.noteItem}>
                        <View style={styles.noteBullet} />
                        <Text style={styles.noteText}>{note}</Text>
                      </View>
                    ))}
                  </View>
                </View>
              </View>
            </View>

            <View style={styles.sideColumn}>
              <SectionTitle
                eyebrow="Preview"
                title="Cartão lateral"
                description="Um bloco compacto para validar layout vertical e leitura rápida."
              />

              <View style={styles.sideCard}>
                <View style={styles.sideCardTop}>
                  <View style={styles.avatar}>
                    <MaterialCommunityIcons name="account-hard-hat-outline" size={24} color="#07110B" />
                  </View>
                  <View style={styles.sideCardCopy}>
                    <Text style={styles.sideCardTitle}>Atlas Performance</Text>
                    <Text style={styles.sideCardText}>Consultoria de treino e acompanhamento de alunos.</Text>
                  </View>
                </View>

                <View style={styles.divider} />

                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Status</Text>
                  <Text style={styles.infoValue}>Pronto para revisão</Text>
                </View>
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Modo</Text>
                  <Text style={styles.infoValue}>Teste de interface</Text>
                </View>
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Tema</Text>
                  <Text style={styles.infoValue}>Escuro com acento verde</Text>
                </View>
              </View>

              <View style={styles.badgeCard}>
                <Text style={styles.badgeCardTitle}>Estados rápidos</Text>
                <View style={styles.smallBadgeRow}>
                  <View style={styles.smallBadgeActive}>
                    <Text style={styles.smallBadgeActiveText}>Ativo</Text>
                  </View>
                  <View style={styles.smallBadge}>
                    <Text style={styles.smallBadgeText}>Pendente</Text>
                  </View>
                  <View style={styles.smallBadge}>
                    <Text style={styles.smallBadgeText}>Rascunho</Text>
                  </View>
                </View>
              </View>
            </View>
          </View>
        </ScrollView>
      </LinearGradient>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#050705',
  },
  background: {
    flex: 1,
  },
  glowTop: {
    position: 'absolute',
    top: -120,
    right: -100,
    width: 280,
    height: 280,
    borderRadius: 999,
    backgroundColor: 'rgba(156, 240, 46, 0.14)',
  },
  glowBottom: {
    position: 'absolute',
    left: -120,
    bottom: -100,
    width: 320,
    height: 320,
    borderRadius: 999,
    backgroundColor: 'rgba(88, 233, 118, 0.08)',
  },
  content: {
    padding: 18,
    gap: 18,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  brandPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  brandDot: {
    width: 8,
    height: 8,
    borderRadius: 999,
    backgroundColor: '#9CF02E',
  },
  brandText: {
    color: '#EAF8E4',
    fontSize: 11,
    fontFamily: 'Sora_700Bold',
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  backButtonText: {
    color: '#F3F7EF',
    fontSize: 12,
    fontFamily: 'Sora_700Bold',
  },
  heroCard: {
    borderRadius: 32,
    overflow: 'hidden',
    padding: 18,
    gap: 18,
    borderWidth: 1,
    borderColor: 'rgba(156, 240, 46, 0.14)',
    backgroundColor: 'rgba(8, 10, 8, 0.92)',
  },
  heroContent: {
    gap: 12,
    maxWidth: 760,
  },
  heroBadge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: 'rgba(156, 240, 46, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(156, 240, 46, 0.18)',
  },
  heroBadgeText: {
    color: '#DDF6CD',
    fontSize: 10,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    fontFamily: 'Sora_800ExtraBold',
  },
  heroTitle: {
    color: '#F3F7EF',
    fontSize: 34,
    lineHeight: 38,
    letterSpacing: -1,
    fontFamily: 'Sora_800ExtraBold',
  },
  heroSubtitle: {
    color: 'rgba(234,248,228,0.76)',
    fontSize: 14,
    lineHeight: 22,
    fontFamily: 'Sora_400Regular',
  },
  tagRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  tag: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  tagText: {
    color: '#EEF4E7',
    fontSize: 11,
    fontFamily: 'Sora_600SemiBold',
  },
  heroStats: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  metricCard: {
    minWidth: 140,
    flexGrow: 1,
    flexBasis: 140,
    padding: 14,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  metricValue: {
    color: '#9CF02E',
    fontSize: 22,
    fontFamily: 'Sora_800ExtraBold',
  },
  metricLabel: {
    marginTop: 4,
    color: 'rgba(234,248,228,0.72)',
    fontSize: 11,
    fontFamily: 'Sora_600SemiBold',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 18,
  },
  mainColumn: {
    flexGrow: 1,
    flexBasis: 560,
    gap: 16,
  },
  sideColumn: {
    flexGrow: 1,
    flexBasis: 300,
    gap: 16,
  },
  sectionHeader: {
    gap: 4,
  },
  eyebrow: {
    color: '#9CF02E',
    fontSize: 10,
    letterSpacing: 1,
    textTransform: 'uppercase',
    fontFamily: 'Sora_800ExtraBold',
  },
  sectionTitle: {
    color: '#F3F7EF',
    fontSize: 20,
    fontFamily: 'Sora_800ExtraBold',
  },
  sectionDescription: {
    color: 'rgba(234,248,228,0.68)',
    fontSize: 12,
    lineHeight: 18,
    fontFamily: 'Sora_400Regular',
  },
  cardRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  featureCard: {
    flexGrow: 1,
    flexBasis: 180,
    minHeight: 146,
    gap: 10,
    padding: 16,
    borderRadius: 24,
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  featureTitle: {
    color: '#F3F7EF',
    fontSize: 15,
    fontFamily: 'Sora_800ExtraBold',
  },
  featureText: {
    color: 'rgba(234,248,228,0.68)',
    fontSize: 12,
    lineHeight: 18,
    fontFamily: 'Sora_400Regular',
  },
  dualPanel: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  panel: {
    flexGrow: 1,
    flexBasis: 250,
    gap: 10,
    padding: 16,
    borderRadius: 24,
    backgroundColor: 'rgba(8, 10, 8, 0.9)',
    borderWidth: 1,
    borderColor: 'rgba(156, 240, 46, 0.12)',
  },
  panelLabel: {
    color: '#9CF02E',
    fontSize: 10,
    letterSpacing: 1,
    textTransform: 'uppercase',
    fontFamily: 'Sora_800ExtraBold',
  },
  panelTitle: {
    color: '#F3F7EF',
    fontSize: 18,
    fontFamily: 'Sora_800ExtraBold',
  },
  input: {
    minHeight: 48,
    paddingHorizontal: 14,
    borderRadius: 16,
    color: '#F3F7EF',
    fontSize: 13,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    fontFamily: 'Sora_500Medium',
  },
  textArea: {
    minHeight: 88,
    textAlignVertical: 'top',
    paddingTop: 14,
  },
  actionRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 4,
  },
  primaryButton: {
    minHeight: 48,
    paddingHorizontal: 16,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#9CF02E',
  },
  primaryButtonText: {
    color: '#061007',
    fontSize: 13,
    fontFamily: 'Sora_800ExtraBold',
  },
  secondaryButton: {
    minHeight: 48,
    paddingHorizontal: 16,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  secondaryButtonText: {
    color: '#EEF4E7',
    fontSize: 13,
    fontFamily: 'Sora_700Bold',
  },
  noteList: {
    gap: 10,
    marginTop: 4,
  },
  noteItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  noteBullet: {
    width: 8,
    height: 8,
    marginTop: 6,
    borderRadius: 999,
    backgroundColor: '#9CF02E',
  },
  noteText: {
    flex: 1,
    color: 'rgba(234,248,228,0.74)',
    fontSize: 12,
    lineHeight: 18,
    fontFamily: 'Sora_400Regular',
  },
  sideCard: {
    gap: 14,
    padding: 16,
    borderRadius: 24,
    backgroundColor: 'rgba(8, 10, 8, 0.92)',
    borderWidth: 1,
    borderColor: 'rgba(156, 240, 46, 0.12)',
  },
  sideCardTop: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#9CF02E',
  },
  sideCardCopy: {
    flex: 1,
    gap: 3,
  },
  sideCardTitle: {
    color: '#F3F7EF',
    fontSize: 16,
    fontFamily: 'Sora_800ExtraBold',
  },
  sideCardText: {
    color: 'rgba(234,248,228,0.68)',
    fontSize: 12,
    lineHeight: 18,
    fontFamily: 'Sora_400Regular',
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  infoLabel: {
    color: 'rgba(234,248,228,0.6)',
    fontSize: 11,
    fontFamily: 'Sora_600SemiBold',
  },
  infoValue: {
    color: '#F3F7EF',
    fontSize: 11,
    fontFamily: 'Sora_700Bold',
  },
  badgeCard: {
    gap: 12,
    padding: 16,
    borderRadius: 24,
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  badgeCardTitle: {
    color: '#F3F7EF',
    fontSize: 15,
    fontFamily: 'Sora_800ExtraBold',
  },
  smallBadgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  smallBadge: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  smallBadgeText: {
    color: 'rgba(234,248,228,0.78)',
    fontSize: 11,
    fontFamily: 'Sora_600SemiBold',
  },
  smallBadgeActive: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: '#9CF02E',
  },
  smallBadgeActiveText: {
    color: '#061007',
    fontSize: 11,
    fontFamily: 'Sora_800ExtraBold',
  },
  pressed: {
    opacity: 0.9,
  },
});
