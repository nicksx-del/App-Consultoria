import { useEffect, useRef, useState } from 'react';
import type { ComponentProps } from 'react';
import {
  Animated,
  Image,
  Linking,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';

import { AuthBackground } from '../components/AuthBackground';
import { BrandMark } from '../components/BrandMark';

const APK_DOWNLOAD_URL = process.env.EXPO_PUBLIC_APK_DOWNLOAD_URL?.trim() ?? '';
const FITTO_BANNER = require('../../assets/readme/fitto-banner.png');
const FITTO_MOBILE_HERO = require('../../assets/readme/fitto-mobile-hero.png');

type IconName = ComponentProps<typeof MaterialCommunityIcons>['name'];
type LoginRole = 'trainer' | 'student';

type HomeScreenProps = {
  onLoginPress: (role: LoginRole) => void;
  onSignupPress: (role: LoginRole) => void;
};

const speechMessages = [
  'Bora evoluir hoje?',
  'Disciplina vence motivação.',
  'Pronto para um novo recorde?',
  'Seu futuro começa agora.',
];

function useIntroMotion() {
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(18)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: 460,
        useNativeDriver: Platform.OS !== 'web',
      }),
      Animated.timing(translateY, {
        toValue: 0,
        duration: 560,
        useNativeDriver: Platform.OS !== 'web',
      }),
    ]).start();
  }, [opacity, translateY]);

  return { opacity, translateY };
}

function useHoverScale() {
  const scale = useRef(new Animated.Value(1)).current;

  const animateTo = (value: number) => {
    Animated.spring(scale, {
      toValue: value,
      damping: 16,
      stiffness: 220,
      mass: 0.8,
      useNativeDriver: Platform.OS !== 'web',
    }).start();
  };

  return { scale, animateTo };
}

function useSpeechRotation() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setIndex((current) => (current + 1) % speechMessages.length);
    }, 3200);

    return () => clearInterval(timer);
  }, []);

  return speechMessages[index] ?? speechMessages[0];
}

function usePulseReveal(delay = 0) {
  const pulse = useRef(new Animated.Value(0)).current;
  const reveal = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const revealAnimation = Animated.timing(reveal, {
      toValue: 1,
      duration: 520,
      delay,
      useNativeDriver: Platform.OS !== 'web',
    });

    const pulseAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1,
          duration: 1500,
          delay,
          useNativeDriver: Platform.OS !== 'web',
        }),
        Animated.timing(pulse, {
          toValue: 0,
          duration: 1500,
          useNativeDriver: Platform.OS !== 'web',
        }),
      ]),
    );

    revealAnimation.start();
    pulseAnimation.start();

    return () => {
      pulseAnimation.stop();
    };
  }, [delay, pulse, reveal]);

  return { pulse, reveal };
}

function useStaggerEntrance(itemCount: number, initialDelay = 0) {
  const values = useRef(Array.from({ length: itemCount }, () => new Animated.Value(0))).current;

  useEffect(() => {
    values.forEach((value) => value.setValue(0));

    Animated.stagger(
      90,
      values.map((value, index) =>
        Animated.timing(value, {
          toValue: 1,
          duration: 420,
          delay: index === 0 ? initialDelay : 0,
          useNativeDriver: Platform.OS !== 'web',
        }),
      ),
    ).start();
  }, [initialDelay, values]);

  return values;
}

function ActionButton({
  label,
  icon,
  variant,
  onPress,
}: {
  label: string;
  icon: IconName;
  variant: 'primary' | 'secondary';
  onPress: () => void;
}) {
  const { scale, animateTo } = useHoverScale();
function RolePill({ label, helper, icon, onPress }: RolePillProps) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.rolePill, pressed && styles.pressedSoft]}
    >
      <View style={styles.roleIconShell}>
        <MaterialCommunityIcons name={icon} size={18} color="#9CF02E" />
      </View>
      <View style={styles.roleCopy}>
        <Text style={styles.roleLabel}>{label}</Text>
        <Text style={styles.roleHelper}>{helper}</Text>
      </View>
      <Feather name="chevron-right" size={16} color="rgba(243, 247, 239, 0.7)" />
    </Pressable>
  );
}

function ActionButton({ label, icon, variant, onPress }: ActionButtonProps) {
  const { scale, animateTo } = useAnimatedScale();
  const isPrimary = variant === 'primary';

  return (
    <Animated.View style={[styles.actionShell, { transform: [{ scale }] }]}>
      <Pressable
        onPress={onPress}
        onPressIn={() => animateTo(Platform.OS === 'web' ? 1.02 : 0.985)}
        onPressOut={() => animateTo(1)}
        onHoverIn={() => animateTo(1.03)}
        onHoverOut={() => animateTo(1)}
        style={({ pressed }) => [
          styles.actionPressable,
          isPrimary ? styles.primaryAction : styles.secondaryAction,
          pressed && styles.pressedSoft,
        ]}
      >
        {isPrimary ? (
          <LinearGradient
            colors={['#B1FF2A', '#58E976']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.primaryFill}
          >
            <MaterialCommunityIcons name={icon} size={18} color="#07110B" />
            <Text style={styles.primaryActionText}>{label}</Text>
            <Feather name="arrow-right" size={16} color="#07110B" />
          </LinearGradient>
        ) : (
          <View style={styles.secondaryFill}>
            <MaterialCommunityIcons name={icon} size={18} color="#EAF8E4" />
            <Text style={styles.secondaryActionText}>{label}</Text>
            <Feather name="arrow-right" size={16} color="rgba(243, 247, 239, 0.72)" />
          </View>
        )}
      </Pressable>
    </Animated.View>
  );
}

function PortalCard({
  title,
  description,
  icon,
  bullets,
  onPress,
  onHoverState,
  active,
}: {
  title: string;
  description: string;
  icon: IconName;
  bullets: string[];
  onPress: () => void;
  onHoverState: (state: 'neutral' | 'trainer' | 'student') => void;
  active: boolean;
}) {
  const { scale, animateTo } = useHoverScale();
  const isTrainerCard = title === 'Sou treinador';
  const hoverState = isTrainerCard ? 'trainer' : 'student';

  return (
    <Animated.View style={[styles.portalShell, { transform: [{ scale }] }]}>
      <Pressable
        onPress={onPress}
        onPressIn={() => animateTo(Platform.OS === 'web' ? 1.02 : 0.985)}
        onPressOut={() => animateTo(1)}
        onHoverIn={() => {
          animateTo(1.03);
          onHoverState(hoverState);
        }}
        onHoverOut={() => {
          animateTo(1);
          onHoverState('neutral');
        }}
        style={({ pressed }) => [styles.portalCard, active && styles.portalCardActive, pressed && styles.pressedSoft]}
      >
        <LinearGradient
          colors={['rgba(156, 240, 46, 0.16)', 'rgba(156, 240, 46, 0.04)', 'rgba(8, 10, 8, 0.92)']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.portalGlow}
        />
        <View style={styles.portalTopRow}>
          <View style={styles.portalIcon}>
            <MaterialCommunityIcons name={icon} size={22} color="#07110B" />
          </View>
          <View style={styles.portalArrow}>
            <Feather name="arrow-up-right" size={18} color="#9CF02E" />
          </View>
        </View>
        <Text style={styles.portalTitle}>{title}</Text>
        <Text style={styles.portalDescription}>{description}</Text>
        <View style={styles.portalList}>
          {bullets.map((bullet) => (
            <View key={bullet} style={styles.portalListItem}>
              <View style={styles.portalBullet} />
              <Text style={styles.portalListText}>{bullet}</Text>
            </View>
          ))}
        </View>
      </Pressable>
    </Animated.View>
  );
}

function BenefitChip({ icon, label }: { icon: IconName; label: string }) {
  return (
    <View style={styles.benefitChip}>
      <MaterialCommunityIcons name={icon} size={18} color="#9CF02E" />
      <Text style={styles.benefitChipText}>{label}</Text>
    </View>
  );
}

function JourneyStage({
  icon,
  title,
  text,
}: {
  icon: IconName;
  title: string;
  text: string;
}) {
  return (
    <View style={styles.journeyCard}>
      <View style={styles.journeyIcon}>
        <MaterialCommunityIcons name={icon} size={18} color="#07110B" />
      </View>
      <Text style={styles.journeyTitle}>{title}</Text>
      <Text style={styles.journeyText}>{text}</Text>
    </View>
  );
}

function openWebRoute(path: string) {
  if (Platform.OS === 'web' && typeof window !== 'undefined') {
    window.location.href = path;
  }
}

function PresentationSection() {
  const { pulse, reveal } = usePulseReveal(140);
  const staged = useStaggerEntrance(6, 220);

  return (
    <Animated.View
      style={{
        opacity: reveal,
        transform: [
          {
            translateY: reveal.interpolate({
              inputRange: [0, 1],
              outputRange: [26, 0],
            }),
          },
        ],
      }}
    >
      <LinearGradient
        colors={['rgba(177, 255, 42, 0.14)', 'rgba(12, 18, 10, 0.92)']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.presentationCard}
      >
        <View style={styles.presentationHeader}>
          <View style={styles.presentationTopRow}>
            <View style={styles.presentationPulseShell}>
              <Animated.View
                style={[
                  styles.presentationPulseRingOuter,
                  {
                    opacity: pulse.interpolate({
                      inputRange: [0, 1],
                      outputRange: [0.34, 0],
                    }),
                    transform: [
                      {
                        scale: pulse.interpolate({
                          inputRange: [0, 1],
                          outputRange: [0.86, 1.85],
                        }),
                      },
                    ],
                  },
                ]}
              />
              <Animated.View
                style={[
                  styles.presentationPulseRingInner,
                  {
                    opacity: pulse.interpolate({
                      inputRange: [0, 1],
                      outputRange: [0.3, 0],
                    }),
                    transform: [
                      {
                        scale: pulse.interpolate({
                          inputRange: [0, 1],
                          outputRange: [0.92, 1.45],
                        }),
                      },
                    ],
                  },
                ]}
              />
              <View style={styles.presentationPulseCore}>
                <MaterialCommunityIcons name="rocket-launch-outline" size={20} color="#061007" />
              </View>
            </View>

            <Animated.View
              style={{
                opacity: staged[0],
                transform: [
                  {
                    translateY: staged[0].interpolate({
                      inputRange: [0, 1],
                      outputRange: [18, 0],
                    }),
                  },
                ],
              }}
            >
              <View style={styles.presentationBadge}>
                <MaterialCommunityIcons name="check-decagram" size={14} color="#061007" />
                <Text style={styles.presentationBadgeText}>Roteiro da semana</Text>
              </View>
            </Animated.View>
          </View>

          <Animated.View
            style={{
              opacity: staged[1],
              transform: [
                {
                  translateY: staged[1].interpolate({
                    inputRange: [0, 1],
                    outputRange: [20, 0],
                  }),
                },
              ],
            }}
          >
            <Text style={styles.presentationTitle}>Apresente, cadastre e coloque os primeiros alunos para rodar.</Text>
            <Text style={styles.presentationText}>
              O Fitto ja esta com cara de produto. Agora a entrada ideal e mostrar a operacao do treinador,
              criar os primeiros acessos e validar a rotina do aluno no celular.
            </Text>
          </Animated.View>
        </View>

        <View style={styles.journeyGrid}>
          {[
            {
              icon: 'presentation-play' as IconName,
              title: '1. Mostrar o valor',
              text: 'Use o demo do treinador para apresentar a visao premium da consultoria.',
            },
            {
              icon: 'account-plus-outline' as IconName,
              title: '2. Criar a base',
              text: 'Cadastre os primeiros alunos com dados minimos para calculo e acompanhamento.',
            },
            {
              icon: 'cellphone-check' as IconName,
              title: '3. Validar o uso',
              text: 'Abra a visao do aluno e confirme treino, dieta e rotina antes de escalar.',
            },
          ].map((item, index) => (
            <Animated.View
              key={item.title}
              style={{
                flexGrow: 1,
                flexBasis: 220,
                opacity: staged[index + 2],
                transform: [
                  {
                    translateY: staged[index + 2].interpolate({
                      inputRange: [0, 1],
                      outputRange: [24, 0],
                    }),
                  },
                ],
              }}
            >
              <JourneyStage {...item} />
            </Animated.View>
          ))}
        </View>

        {Platform.OS === 'web' ? (
          <Animated.View
            style={{
              opacity: staged[5],
              transform: [
                {
                  translateY: staged[5].interpolate({
                    inputRange: [0, 1],
                    outputRange: [22, 0],
                  }),
                },
              ],
            }}
          >
            <View style={styles.presentationActions}>
              <Pressable
                onPress={() => openWebRoute('/?demo=trainer')}
                style={({ pressed }) => [styles.presentationPrimaryAction, pressed && styles.pressedSoft]}
              >
                <Feather name="play" size={15} color="#061007" />
                <Text style={styles.presentationPrimaryActionText}>Ver demo do treinador</Text>
              </Pressable>
              <Pressable
                onPress={() => openWebRoute('/?demo=student')}
                style={({ pressed }) => [styles.presentationSecondaryAction, pressed && styles.pressedSoft]}
              >
                <Feather name="smartphone" size={15} color="#EAF8E4" />
                <Text style={styles.presentationSecondaryActionText}>Ver demo do aluno</Text>
              </Pressable>
            </View>
          </Animated.View>
        ) : null}
      </LinearGradient>
    </Animated.View>
  );
}

function FittoHero({ message, compact }: { message: string; compact: boolean }) {
  const floatY = useRef(new Animated.Value(0)).current;
  const glow = useRef(new Animated.Value(0)).current;
  const pulse = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(floatY, {
          toValue: -8,
          duration: 2600,
          useNativeDriver: Platform.OS !== 'web',
        }),
        Animated.timing(floatY, {
          toValue: 0,
          duration: 2600,
          useNativeDriver: Platform.OS !== 'web',
        }),
      ]),
    ).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(glow, {
          toValue: 1,
          duration: 2400,
          useNativeDriver: Platform.OS !== 'web',
        }),
        Animated.timing(glow, {
          toValue: 0,
          duration: 2400,
          useNativeDriver: Platform.OS !== 'web',
        }),
      ]),
    ).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1,
          duration: 1800,
          useNativeDriver: Platform.OS !== 'web',
        }),
        Animated.timing(pulse, {
          toValue: 0,
          duration: 1800,
          useNativeDriver: Platform.OS !== 'web',
        }),
      ]),
    ).start();
  }, [floatY, glow, pulse]);

  return (
    <View style={[styles.heroArtWrap, compact && styles.heroArtWrapCompact]}>
      <Animated.View
        style={[
          styles.heroAura,
          {
            opacity: glow.interpolate({
              inputRange: [0, 1],
              outputRange: [0.45, 0.8],
            }),
            transform: [
              {
                scale: glow.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0.95, 1.08],
                }),
              },
            ],
          },
        ]}
      />
      <Animated.View
        style={[
          styles.heroOrbitOne,
          {
            opacity: pulse.interpolate({
              inputRange: [0, 1],
              outputRange: [0.18, 0.34],
            }),
          },
        ]}
      />
      <Animated.View
        style={[
          styles.heroOrbitTwo,
          {
            opacity: pulse.interpolate({
              inputRange: [0, 1],
              outputRange: [0.12, 0.24],
            }),
          },
        ]}
      />
      <Animated.View
        style={[
          styles.heroMascotWrap,
          {
            transform: [
              {
                translateY: floatY,
              },
              {
                scale: pulse.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0.985, 1.01],
                }),
              },
            ],
          },
        ]}
      >
        <Image
          source={compact ? FITTO_MOBILE_HERO : FITTO_BANNER}
          style={[styles.heroMascot, compact && styles.heroMascotCompact]}
          resizeMode="contain"
        />
      </Animated.View>
      {!compact ? (
        <Animated.View
          style={[
            styles.speechBubble,
            {
              opacity: pulse.interpolate({
                inputRange: [0, 1],
                outputRange: [0.94, 1],
              }),
            },
          ]}
        >
          <View style={styles.speechBubbleTail} />
          <Text style={styles.speechBubbleTitle}>Fala, campeão!</Text>
          <Text style={styles.speechBubbleText}>{message}</Text>
        </Animated.View>
      ) : null}
      <View style={styles.heroSparkOne} />
      <View style={styles.heroSparkTwo} />
      <View style={styles.heroSparkThree} />
    </View>
  );
}

function IntroEntryButton({
  label,
  icon,
  variant,
  onPress,
}: {
  label: string;
  icon: IconName;
  variant: 'primary' | 'secondary';
  onPress: () => void;
}) {
  const { scale, animateTo } = useHoverScale();
  const isPrimary = variant === 'primary';

  return (
    <Animated.View style={[styles.introEntryShell, { transform: [{ scale }] }]}>
      <Pressable
        onPress={onPress}
        onPressIn={() => animateTo(Platform.OS === 'web' ? 1.02 : 0.985)}
        onPressOut={() => animateTo(1)}
        onHoverIn={() => animateTo(1.02)}
        onHoverOut={() => animateTo(1)}
        style={({ pressed }) => [
          styles.introEntryButton,
          isPrimary ? styles.introEntryButtonPrimary : styles.introEntryButtonSecondary,
          pressed && styles.pressedSoft,
        ]}
      >
        <View style={[styles.introEntryIcon, isPrimary && styles.introEntryIconPrimary]}>
          <MaterialCommunityIcons name={icon} size={17} color={isPrimary ? '#061007' : '#9CF02E'} />
        </View>
        <Text style={[styles.introEntryText, isPrimary && styles.introEntryTextPrimary]}>{label}</Text>
        <Feather name="arrow-right" size={15} color={isPrimary ? '#061007' : '#DDF6CD'} />
      </Pressable>
    </Animated.View>
  );
}

function IntroSignal({ icon, label }: { icon: IconName; label: string }) {
  return (
    <View style={styles.introSignal}>
      <MaterialCommunityIcons name={icon} size={15} color="#9CF02E" />
      <Text style={styles.introSignalText}>{label}</Text>
    </View>
  );
}

function PremiumIntroHero({
  compact,
  message,
  onLoginPress,
  onSignupPress,
}: {
  compact: boolean;
  message: string;
  onLoginPress: (role: LoginRole) => void;
  onSignupPress: (role: LoginRole) => void;
}) {
  const { pulse, reveal } = usePulseReveal(60);
  const staged = useStaggerEntrance(6, 140);

  return (
    <Animated.View
      style={[
        styles.introHeroShell,
        compact && styles.introHeroShellCompact,
        {
          opacity: reveal,
          transform: [
            {
              translateY: reveal.interpolate({
                inputRange: [0, 1],
                outputRange: [28, 0],
              }),
            },
          ],
        },
      ]}
    >
      <LinearGradient
        colors={['rgba(16, 24, 14, 0.98)', 'rgba(7, 10, 8, 0.94)', 'rgba(5, 7, 5, 0.98)']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.introHeroCard}
      >
        <Animated.View
          style={[
            styles.introHeroAura,
            {
              opacity: pulse.interpolate({
                inputRange: [0, 1],
                outputRange: [0.18, 0.38],
              }),
              transform: [
                {
                  scale: pulse.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0.9, 1.16],
                  }),
                },
              ],
            },
          ]}
        />
        <Animated.View
          style={[
            styles.introHeroRing,
            {
              opacity: pulse.interpolate({
                inputRange: [0, 1],
                outputRange: [0.22, 0],
              }),
              transform: [
                {
                  scale: pulse.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0.92, 1.2],
                  }),
                },
              ],
            },
          ]}
        />

        <View style={[styles.introHeroGrid, compact && styles.introHeroGridCompact]}>
          <View style={styles.introHeroCopy}>
            <Animated.View
              style={{
                opacity: staged[0],
                transform: [
                  {
                    translateY: staged[0].interpolate({
                      inputRange: [0, 1],
                      outputRange: [20, 0],
                    }),
                  },
                ],
              }}
            >
              <View style={styles.introHeroBadge}>
                <View style={styles.introHeroBadgeDot} />
                <Text style={styles.introHeroBadgeText}>Pulse conectado</Text>
              </View>
            </Animated.View>

            <Animated.View
              style={{
                opacity: staged[1],
                transform: [
                  {
                    translateY: staged[1].interpolate({
                      inputRange: [0, 1],
                      outputRange: [22, 0],
                    }),
                  },
                ],
              }}
            >
              <Text style={[styles.introHeroTitle, compact && styles.introHeroTitleCompact]}>
                Seu parceiro na <Text style={styles.heroAccent}>evolucao</Text> com cara de produto premium.
              </Text>
              <Text style={[styles.introHeroSubtitle, compact && styles.introHeroSubtitleCompact]}>
                Um inicio mais vivo, mais confiante e mais claro para treinador e aluno entrarem em
                fluxo logo no primeiro toque.
              </Text>
            </Animated.View>

            <Animated.View
              style={{
                opacity: staged[2],
                transform: [
                  {
                    translateY: staged[2].interpolate({
                      inputRange: [0, 1],
                      outputRange: [22, 0],
                    }),
                  },
                ],
              }}
            >
              <View style={styles.introSignalRow}>
                <IntroSignal icon="flash-outline" label="Entrada em sequencia" />
                <IntroSignal icon="shield-check-outline" label="Fluxo confiavel" />
                <IntroSignal icon="cellphone-check" label="Pronto para demo" />
              </View>
            </Animated.View>

            <Animated.View
              style={{
                opacity: staged[3],
                transform: [
                  {
                    translateY: staged[3].interpolate({
                      inputRange: [0, 1],
                      outputRange: [24, 0],
                    }),
                  },
                ],
              }}
            >
              <View style={styles.introEntryRow}>
                <IntroEntryButton
                  label="Entrar como treinador"
                  icon="account-tie-outline"
                  variant="primary"
                  onPress={() => onLoginPress('trainer')}
                />
                <IntroEntryButton
                  label="Criar conta"
                  icon="account-plus-outline"
                  variant="secondary"
                  onPress={() => onSignupPress('trainer')}
                />
              </View>
            </Animated.View>

            <Animated.View
              style={{
                opacity: staged[4],
                transform: [
                  {
                    translateY: staged[4].interpolate({
                      inputRange: [0, 1],
                      outputRange: [22, 0],
                    }),
                  },
                ],
              }}
            >
              <View style={styles.introStatusRail}>
                <Text style={styles.introStatusLabel}>Estado do sistema</Text>
                <Text style={styles.introStatusText}>
                  Home premium, demo web e operacao inicial alinhadas para apresentacao.
                </Text>
              </View>
            </Animated.View>
          </View>

          <Animated.View
            style={{
              flex: 1,
              minWidth: 0,
              opacity: staged[5],
              transform: [
                {
                  translateY: staged[5].interpolate({
                    inputRange: [0, 1],
                    outputRange: [26, 0],
                  }),
                },
              ],
            }}
          >
            <View style={[styles.introArtCard, compact && styles.introArtCardCompact]}>
              <Animated.View
                style={[
                  styles.introArtPulseOuter,
                  {
                    opacity: pulse.interpolate({
                      inputRange: [0, 1],
                      outputRange: [0.26, 0],
                    }),
                    transform: [
                      {
                        scale: pulse.interpolate({
                          inputRange: [0, 1],
                          outputRange: [0.92, 1.4],
                        }),
                      },
                    ],
                  },
                ]}
              />
              <Animated.View
                style={[
                  styles.introArtPulseInner,
                  {
                    opacity: pulse.interpolate({
                      inputRange: [0, 1],
                      outputRange: [0.2, 0],
                    }),
                    transform: [
                      {
                        scale: pulse.interpolate({
                          inputRange: [0, 1],
                          outputRange: [0.96, 1.18],
                        }),
                      },
                    ],
                  },
                ]}
              />

              <View style={styles.introArtBadge}>
                <View style={styles.introArtBadgeDot} />
                <Text style={styles.introArtBadgeText}>Sistema ativo</Text>
              </View>

              <Image
                source={compact ? FITTO_MOBILE_HERO : FITTO_BANNER}
                style={[styles.introArtImage, compact && styles.introArtImageCompact]}
                resizeMode="contain"
              />

              <View style={[styles.introArtSpeech, compact && styles.introArtSpeechCompact]}>
                <Text style={styles.introArtSpeechTitle}>Fitto online</Text>
                <Text style={styles.introArtSpeechText}>{message}</Text>
              </View>
            </View>
          </Animated.View>
        </View>
      </LinearGradient>
    </Animated.View>
  );
}

export function HomeScreen({ onLoginPress, onSignupPress }: HomeScreenProps) {
  const { width } = useWindowDimensions();
  const isWide = width >= 980;
  const compact = !isWide;
  const { opacity, translateY } = useIntroMotion();
  const speechMessage = useSpeechRotation();
  const [fittoMood, setFittoMood] = useState<'neutral' | 'trainer' | 'student'>('neutral');
  const fittoCaption =
    fittoMood === 'trainer'
      ? 'Treinador: vamos montar a melhor sessão.'
      : fittoMood === 'student'
        ? 'Aluno: foco na execução e no progresso.'
        : speechMessage;

  return (
    <SafeAreaView style={styles.screen}>
      <AuthBackground />
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false} bounces={false}>
        <Animated.View
          style={[
            styles.page,
            {
              opacity,
              transform: [{ translateY }],
            },
          ]}
        >
          <View style={[styles.shell, isWide && styles.shellWide]}>
            <View style={styles.topBar}>
              <BrandMark
                size="md"
                align="left"
                subtitle="Seu mentor fitness"
                titleStyle={styles.brandTitle}
                subtitleStyle={styles.brandSubtitle}
                containerStyle={styles.brandWrap}
                logoShellStyle={styles.brandLogoShell}
              />

              <View style={styles.heroCopy}>
                <View style={styles.badge}>
                  <Feather name="zap" size={12} color="#9CF02E" />
                  <Text style={styles.badgeText}>Experiência premium para treinador e aluno</Text>
                </View>

            <PremiumIntroHero
              compact={compact}
              message={fittoCaption}
              onLoginPress={onLoginPress}
              onSignupPress={onSignupPress}
            />

            <View style={styles.heroCopyBlock}>
              <Text style={[styles.heroTitle, compact && styles.heroTitleCompact]}>
                Mais que um app.{'\n'}
                Seu parceiro na <Text style={styles.heroAccent}>evolução.</Text>
              </Text>
              <Text style={[styles.heroSubtitle, compact && styles.heroSubtitleCompact]}>
                Treinos inteligentes para treinadores e alunos.
              </Text>
            </View>

            {!compact ? <FittoHero message={fittoCaption} compact={compact} /> : null}

            {!compact ? (
              <>
                <Text style={styles.title}>Treino, dieta e acompanhamento em um só lugar.</Text>
                <Text style={styles.subtitle}>
                  Escolha seu perfil e siga direto para uma experiência feita para uso diário,
                  clara e profissional.
                </Text>

                <View style={styles.rolesRow}>
                  <RolePill
                    label="Sou treinador"
                    helper="Criar treinos, dieta e acompanhar alunos"
                    icon="account-tie-outline"
                    onPress={() => onLoginPress('trainer')}
                  />
                  <RolePill
                    label="Sou aluno"
                    helper="Ver treino, dieta e check-ins do dia"
                    icon="account-outline"
                    onPress={() => onLoginPress('student')}
                  />
                </View>

                <View style={styles.featureList}>
                  {features.map((item) => (
                    <FeatureCard
                      key={item.title}
                      icon={item.icon}
                      title={item.title}
                      description={item.description}
                    />
                  ))}
                </View>

                <View style={styles.portalGrid}>
                  <PortalCard
                    title="Sou treinador"
                    description="Crie treinos personalizados. Gerencie alunos. Acompanhe evolução."
                    icon="dumbbell"
                    bullets={['Criar treinos personalizados', 'Gerenciar alunos', 'Acompanhar evolução']}
                    onPress={() => onLoginPress('trainer')}
                    onHoverState={setFittoMood}
                    active={fittoMood === 'trainer'}
                  />
                  <PortalCard
                    title="Sou aluno"
                    description="Execute treinos. Registre cargas. Acompanhe resultados."
                    icon="account-outline"
                    bullets={['Executar treinos', 'Registrar cargas', 'Acompanhar resultados']}
                    onPress={() => onLoginPress('student')}
                    onHoverState={setFittoMood}
                    active={fittoMood === 'student'}
                  />
                </View>
              </>
            ) : null}

              </View>
            ) : null}

            <View style={styles.actionsRow}>
              <ActionButton
                label="Entrar como treinador"
                icon="account-tie-outline"
                variant="primary"
                onPress={() => onLoginPress('trainer')}
              />
              <ActionButton
                label="Entrar como aluno"
                icon="account-outline"
                variant="secondary"
                onPress={() => onLoginPress('student')}
              />
            </View>

            {Platform.OS === 'web' ? (
              <View style={styles.demoBlock}>
                <View style={styles.demoHeader}>
                  <View style={styles.demoBadge}>
                    <MaterialCommunityIcons name="flask-outline" size={14} color="#061007" />
                    <Text style={styles.demoBadgeText}>Modo de demo</Text>
                  </View>
                  <Text style={styles.demoTitle}>Entrar automaticamente nas contas de teste</Text>
                  <Text style={styles.demoText}>
                    Use estes atalhos para abrir a experiência completa sem login manual e validar a interface.
                  </Text>
                </View>

                <View style={styles.demoActions}>
                  <Pressable
                    onPress={() => openWebRoute('/?demo=trainer')}
                    style={({ pressed }) => [styles.demoButtonPrimary, pressed && styles.pressedSoft]}
                  >
                    <MaterialCommunityIcons name="account-tie-outline" size={16} color="#07110B" />
                    <Text style={styles.demoButtonPrimaryText}>Demo treinador</Text>
                  </Pressable>

                  <Pressable
                    onPress={() => openWebRoute('/?demo=student')}
                    style={({ pressed }) => [styles.demoButtonSecondary, pressed && styles.pressedSoft]}
                  >
                    <MaterialCommunityIcons name="account-outline" size={16} color="#EAF8E4" />
                    <Text style={styles.demoButtonSecondaryText}>Demo aluno</Text>
                  </Pressable>
                </View>
              </View>
            ) : null}

            <View style={styles.linksRow}>
              <Text style={styles.linksLabel}>Acesso rápido</Text>
              <View style={styles.linksWrap}>
                <TextLink label="Criar conta" icon="account-plus-outline" onPress={() => onSignupPress('trainer')} />
                <TextLink
                  label="Baixar APK"
                  icon="download-outline"
                  onPress={() => {
                    if (Platform.OS === 'web') {
                      window.location.href = APK_DOWNLOAD_URL || '/?page=download';
                      return;
                    }

                    if (APK_DOWNLOAD_URL) {
                      void Linking.openURL(APK_DOWNLOAD_URL);
                    }
                  }}
                />
                <TextLink label="Ajuda" icon="help-circle-outline" onPress={() => onLoginPress('trainer')} />
              </View>
            </View>
          </View>
        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
}

function TextLink({
  label,
  icon,
  onPress,
}: {
  label: string;
  icon: IconName;
  onPress: () => void;
}) {
  const { scale, animateTo } = useHoverScale();

  return (
    <Animated.View style={{ transform: [{ scale }] }}>
      <Pressable
        onPress={onPress}
        onPressIn={() => animateTo(Platform.OS === 'web' ? 1.03 : 0.985)}
        onPressOut={() => animateTo(1)}
        onHoverIn={() => animateTo(1.03)}
        onHoverOut={() => animateTo(1)}
        style={({ pressed }) => [styles.textLink, pressed && styles.pressedSoft]}
      >
        <MaterialCommunityIcons name={icon} size={14} color="#9CF02E" />
        <Text style={styles.textLinkText}>{label}</Text>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#020302',
  },
  scrollContent: {
    flexGrow: 1,
  },
  page: {
    flex: 1,
    paddingHorizontal: 18,
    paddingVertical: 22,
  },
  shell: {
    width: '100%',
    maxWidth: 1080,
    alignSelf: 'center',
    gap: 18,
  },
  shellWide: {
    maxWidth: 1120,
  },
  topBar: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  brandWrap: {
    gap: 8,
  },
  brandLogoShell: {
    backgroundColor: 'rgba(156, 240, 46, 0.12)',
  },
  brandTitle: {
    color: '#F3F7EF',
    fontSize: 18,
    fontFamily: 'Sora_700Bold',
    letterSpacing: 0.2,
  },
  brandSubtitle: {
    color: 'rgba(193, 202, 186, 0.78)',
    fontSize: 11,
    fontFamily: 'Sora_500Medium',
  },
  heroCopyBlock: {
    display: 'none',
    alignItems: 'center',
    gap: 10,
    paddingTop: 6,
  },
  heroTitle: {
    color: '#F3F7EF',
    fontSize: 34,
    lineHeight: 40,
    textAlign: 'center',
    fontFamily: 'Sora_800ExtraBold',
    letterSpacing: -0.9,
    maxWidth: 720,
  },
  heroTitleCompact: {
    fontSize: 28,
    lineHeight: 34,
    maxWidth: 360,
  },
  heroAccent: {
    color: '#9CF02E',
  },
  heroSubtitle: {
    color: 'rgba(193, 202, 186, 0.82)',
    fontSize: 15,
    lineHeight: 22,
    textAlign: 'center',
    fontFamily: 'Sora_400Regular',
    maxWidth: 560,
  },
  heroSubtitleCompact: {
    maxWidth: 320,
    fontSize: 14,
    lineHeight: 20,
  },
  heroArtWrap: {
    display: 'none',
    position: 'relative',
    alignSelf: 'center',
    width: '100%',
    minHeight: 380,
    borderRadius: 34,
    overflow: 'hidden',
    backgroundColor: 'rgba(7, 10, 8, 0.82)',
    borderWidth: 1,
    borderColor: 'rgba(156, 240, 46, 0.08)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  heroArtWrapCompact: {
    minHeight: 480,
  },
  heroAura: {
    position: 'absolute',
    width: 420,
    height: 420,
    borderRadius: 420,
    backgroundColor: 'rgba(156, 240, 46, 0.16)',
    shadowColor: '#9CF02E',
    shadowOpacity: 0.3,
    shadowRadius: 60,
    shadowOffset: { width: 0, height: 0 },
  },
  heroOrbitOne: {
    position: 'absolute',
    width: 520,
    height: 520,
    borderRadius: 520,
    borderWidth: 1,
    borderColor: 'rgba(156, 240, 46, 0.18)',
  },
  heroOrbitTwo: {
    position: 'absolute',
    width: 650,
    height: 650,
    borderRadius: 650,
    borderWidth: 1,
    borderColor: 'rgba(156, 240, 46, 0.08)',
  },
  heroMascotWrap: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroMascot: {
    width: '100%',
    maxWidth: 880,
    height: 420,
    marginTop: 8,
  },
  heroMascotCompact: {
    maxWidth: 360,
    height: 440,
    marginTop: -6,
  },
  speechBubble: {
    position: 'absolute',
    right: 18,
    top: '36%',
    maxWidth: 240,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 22,
    backgroundColor: 'rgba(12, 16, 12, 0.9)',
    borderWidth: 1,
    borderColor: 'rgba(156, 240, 46, 0.55)',
    shadowColor: '#9CF02E',
    shadowOpacity: 0.18,
    shadowRadius: 22,
    shadowOffset: { width: 0, height: 10 },
  },
  speechBubbleCompact: {
    right: 12,
    top: 28,
    maxWidth: 174,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  speechBubbleTail: {
    position: 'absolute',
    left: -8,
    top: 46,
    width: 16,
    height: 16,
    backgroundColor: 'rgba(12, 16, 12, 0.9)',
    borderLeftWidth: 1,
    borderBottomWidth: 1,
    borderColor: 'rgba(156, 240, 46, 0.55)',
    transform: [{ rotate: '45deg' }],
  },
  speechBubbleTitle: {
    color: '#9CF02E',
    fontSize: 18,
    fontFamily: 'Sora_800ExtraBold',
  },
  speechBubbleText: {
    marginTop: 6,
    color: '#F3F7EF',
    fontSize: 13,
    lineHeight: 18,
    fontFamily: 'Sora_500Medium',
  },
  heroSparkOne: {
    position: 'absolute',
    left: '8%',
    top: '28%',
    width: 6,
    height: 6,
    borderRadius: 999,
    backgroundColor: '#9CF02E',
    shadowColor: '#9CF02E',
    shadowOpacity: 0.7,
    shadowRadius: 12,
  },
  heroSparkTwo: {
    position: 'absolute',
    right: '12%',
    top: '22%',
    width: 5,
    height: 5,
    borderRadius: 999,
    backgroundColor: '#9CF02E',
    shadowColor: '#9CF02E',
    shadowOpacity: 0.7,
    shadowRadius: 12,
  },
  heroSparkThree: {
    position: 'absolute',
    left: '14%',
    bottom: '18%',
    width: 4,
    height: 4,
    borderRadius: 999,
    backgroundColor: '#9CF02E',
    shadowColor: '#9CF02E',
    shadowOpacity: 0.6,
    shadowRadius: 10,
  },
  portalGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 14,
  },
  portalShell: {
    flexGrow: 1,
    flexBasis: 340,
    minWidth: 0,
  },
  portalCard: {
    position: 'relative',
    overflow: 'hidden',
    minHeight: 248,
    padding: 20,
    borderRadius: 28,
    backgroundColor: 'rgba(12, 15, 12, 0.9)',
    borderWidth: 1,
    borderColor: 'rgba(156, 240, 46, 0.18)',
    gap: 14,
  },
  portalCardActive: {
    borderColor: 'rgba(177, 255, 42, 0.55)',
    shadowColor: '#9CF02E',
    shadowOpacity: 0.2,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 10 },
  },
  portalGlow: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    opacity: 0.92,
  },
  portalTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  portalIcon: {
    width: 54,
    height: 54,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#9CF02E',
    shadowColor: '#9CF02E',
    shadowOpacity: 0.18,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
  },
  portalArrow: {
    width: 42,
    height: 42,
    borderRadius: 42,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(156, 240, 46, 0.06)',
    borderWidth: 1,
    borderColor: 'rgba(156, 240, 46, 0.12)',
  },
  portalTitle: {
    color: '#F3F7EF',
    fontSize: 24,
    lineHeight: 28,
    fontFamily: 'Sora_800ExtraBold',
    letterSpacing: -0.4,
  },
  portalDescription: {
    color: 'rgba(193, 202, 186, 0.82)',
    fontSize: 13,
    lineHeight: 20,
    fontFamily: 'Sora_400Regular',
    maxWidth: 420,
  },
  portalList: {
    gap: 10,
    paddingTop: 4,
  rolesRow: {
    width: '100%',
    gap: 10,
  },
  rolePill: {
    minHeight: 64,
    paddingHorizontal: 14,
    paddingVertical: 13,
    borderRadius: 18,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: 'rgba(22, 26, 18, 0.82)',
    borderWidth: 1,
    borderColor: 'rgba(146, 255, 68, 0.16)',
  },
  roleIconShell: {
    width: 34,
    height: 34,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(156, 240, 46, 0.06)',
    borderWidth: 1,
    borderColor: 'rgba(156, 240, 46, 0.12)',
  },
  roleCopy: {
    flex: 1,
    gap: 2,
  },
  roleLabel: {
    color: '#F3F7EF',
    fontSize: 15,
    fontFamily: 'Sora_700Bold',
  },
  roleHelper: {
    color: 'rgba(193, 202, 186, 0.74)',
    fontSize: 12,
    lineHeight: 17,
    fontFamily: 'Sora_400Regular',
  },
  featureList: {
    gap: 12,
  },
  portalListItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },
  portalBullet: {
    width: 8,
    height: 8,
    borderRadius: 999,
    backgroundColor: '#9CF02E',
  },
  portalListText: {
    color: '#EAF8E4',
    fontSize: 13,
    lineHeight: 18,
    fontFamily: 'Sora_600SemiBold',
  },
  benefitsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 10,
  },
  benefitChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 999,
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
  },
  benefitChipText: {
    color: '#EAF8E4',
    fontSize: 12,
    fontFamily: 'Sora_600SemiBold',
  },
  presentationCard: {
    gap: 18,
    padding: 20,
    borderRadius: 28,
    borderWidth: 1,
    borderColor: 'rgba(156, 240, 46, 0.12)',
    boxShadow: '0 24px 60px rgba(0, 0, 0, 0.42)',
    shadowColor: '#000',
    shadowOpacity: 0.42,
    shadowRadius: 22,
    shadowOffset: { width: 0, height: 14 },
  },
  presentationHeader: {
    gap: 10,
  },
  presentationTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  presentationPulseShell: {
    width: 68,
    height: 68,
    alignItems: 'center',
    justifyContent: 'center',
  },
  presentationPulseRingOuter: {
    position: 'absolute',
    width: 68,
    height: 68,
    borderRadius: 999,
    backgroundColor: 'rgba(11, 17, 11, 0.94)',
    borderWidth: 1,
    borderColor: 'rgba(156, 240, 46, 0.16)',
  },
  presentationPulseRingInner: {
    position: 'absolute',
    width: 54,
    height: 54,
    borderRadius: 999,
    backgroundColor: 'rgba(20, 30, 18, 0.72)',
    borderWidth: 1,
    borderColor: 'rgba(177, 255, 42, 0.18)',
  },
  presentationPulseCore: {
    width: 44,
    height: 44,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#9CF02E',
    shadowColor: '#9CF02E',
    shadowOpacity: 0.22,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 10 },
  },
  presentationBadge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: '#9CF02E',
  },
  presentationBadgeText: {
    color: '#061007',
    fontSize: 10,
    fontFamily: 'Sora_800ExtraBold',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  presentationTitle: {
    color: '#F3F7EF',
    fontSize: 24,
    lineHeight: 30,
    fontFamily: 'Sora_800ExtraBold',
    letterSpacing: -0.5,
    maxWidth: 720,
  },
  presentationText: {
    color: 'rgba(222, 236, 214, 0.78)',
    fontSize: 13,
    lineHeight: 21,
    fontFamily: 'Sora_400Regular',
    maxWidth: 760,
  },
  journeyGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  journeyCard: {
    flexGrow: 1,
    flexBasis: 220,
    minWidth: 0,
    gap: 10,
    padding: 16,
    borderRadius: 22,
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.06)',
  },
  journeyIcon: {
    width: 40,
    height: 40,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#9CF02E',
  },
  journeyTitle: {
    color: '#F3F7EF',
    fontSize: 15,
    lineHeight: 20,
    fontFamily: 'Sora_700Bold',
  },
  journeyText: {
    color: 'rgba(222, 236, 214, 0.72)',
    fontSize: 12,
    lineHeight: 19,
    fontFamily: 'Sora_400Regular',
  },
  presentationActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  presentationPrimaryAction: {
    minHeight: 46,
    paddingHorizontal: 16,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#9CF02E',
  },
  presentationPrimaryActionText: {
    color: '#061007',
    fontSize: 12,
    fontFamily: 'Sora_800ExtraBold',
  },
  presentationSecondaryAction: {
    minHeight: 46,
    paddingHorizontal: 16,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: 'rgba(18, 21, 18, 0.92)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  presentationSecondaryActionText: {
    color: '#EAF8E4',
    fontSize: 12,
    fontFamily: 'Sora_700Bold',
  },
  footerCard: {
    alignItems: 'center',
    gap: 6,
    paddingVertical: 22,
    paddingHorizontal: 18,
    borderRadius: 24,
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
  },
  footerQuote: {
    color: '#F3F7EF',
    fontSize: 17,
    lineHeight: 24,
    textAlign: 'center',
    fontFamily: 'Sora_800ExtraBold',
  },
  footerText: {
    color: 'rgba(193, 202, 186, 0.8)',
    fontSize: 13,
    lineHeight: 18,
    textAlign: 'center',
    fontFamily: 'Sora_400Regular',
  },
  footerHeart: {
    width: 24,
    height: 24,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
    backgroundColor: 'rgba(156, 240, 46, 0.08)',
  },
  actionsRow: {
    gap: 12,
  },
  demoBlock: {
    gap: 12,
    padding: 16,
    borderRadius: 24,
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    borderWidth: 1,
    borderColor: 'rgba(156, 240, 46, 0.14)',
  },
  demoHeader: {
    gap: 6,
  },
  demoBadge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: '#9CF02E',
  },
  demoBadgeText: {
    color: '#061007',
    fontSize: 10,
    fontFamily: 'Sora_800ExtraBold',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  demoTitle: {
    color: '#F3F7EF',
    fontSize: 16,
    lineHeight: 22,
    fontFamily: 'Sora_800ExtraBold',
  },
  demoText: {
    color: 'rgba(234, 248, 228, 0.72)',
    fontSize: 12,
    lineHeight: 18,
    fontFamily: 'Sora_400Regular',
  },
  demoActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  demoButtonPrimary: {
    flexGrow: 1,
    flexBasis: 200,
    minHeight: 52,
    paddingHorizontal: 16,
    borderRadius: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#9CF02E',
  },
  demoButtonPrimaryText: {
    color: '#07110B',
    fontSize: 13,
    fontFamily: 'Sora_800ExtraBold',
  },
  demoButtonSecondary: {
    flexGrow: 1,
    flexBasis: 200,
    minHeight: 52,
    paddingHorizontal: 16,
    borderRadius: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: 'rgba(18, 21, 18, 0.92)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  demoButtonSecondaryText: {
    color: '#EEF4E7',
    fontSize: 13,
    fontFamily: 'Sora_700Bold',
  },
  introHeroShell: {
    width: '100%',
  },
  introHeroShellCompact: {
    width: '100%',
  },
  introHeroCard: {
    position: 'relative',
    overflow: 'hidden',
    padding: 20,
    borderRadius: 36,
    borderWidth: 1,
    borderColor: 'rgba(156, 240, 46, 0.12)',
    boxShadow: '0 30px 80px rgba(0, 0, 0, 0.46)',
    shadowColor: '#000',
    shadowOpacity: 0.46,
    shadowRadius: 28,
    shadowOffset: { width: 0, height: 18 },
  },
  introHeroAura: {
    position: 'absolute',
    left: '14%',
    top: -60,
    width: 340,
    height: 340,
    borderRadius: 999,
    backgroundColor: 'rgba(156, 240, 46, 0.12)',
  },
  introHeroRing: {
    position: 'absolute',
    right: -50,
    top: 40,
    width: 280,
    height: 280,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(156, 240, 46, 0.12)',
  },
  introHeroGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'stretch',
    gap: 18,
  },
  introHeroGridCompact: {
    gap: 14,
  },
  introHeroCopy: {
    flexGrow: 1,
    flexBasis: 360,
    minWidth: 0,
    gap: 14,
    justifyContent: 'center',
  },
  introHeroBadge: {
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
  introHeroBadgeDot: {
    width: 8,
    height: 8,
    borderRadius: 999,
    backgroundColor: '#9CF02E',
  },
  introHeroBadgeText: {
    color: '#DDF6CD',
    fontSize: 10,
    fontFamily: 'Sora_800ExtraBold',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  introHeroTitle: {
    color: '#F3F7EF',
    fontSize: 42,
    lineHeight: 46,
    fontFamily: 'Sora_800ExtraBold',
    letterSpacing: -1.2,
    maxWidth: 640,
  },
  introHeroTitleCompact: {
    fontSize: 30,
    lineHeight: 34,
    maxWidth: 360,
  },
  introHeroSubtitle: {
    marginTop: 10,
    color: 'rgba(214, 227, 204, 0.78)',
    fontSize: 15,
    lineHeight: 24,
    fontFamily: 'Sora_400Regular',
    maxWidth: 560,
  },
  introHeroSubtitleCompact: {
    fontSize: 14,
    lineHeight: 22,
    maxWidth: 340,
  },
  introSignalRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  introSignal: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 999,
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.06)',
  },
  introSignalText: {
    color: '#EAF8E4',
    fontSize: 11,
    fontFamily: 'Sora_600SemiBold',
  },
  introEntryRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  introEntryShell: {
    flexGrow: 1,
    flexBasis: 210,
    minWidth: 0,
  },
  introEntryButton: {
    minHeight: 60,
    borderRadius: 20,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  introEntryButtonPrimary: {
    backgroundColor: '#9CF02E',
    shadowColor: '#9CF02E',
    shadowOpacity: 0.2,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 10 },
  },
  introEntryButtonSecondary: {
    backgroundColor: 'rgba(18, 21, 18, 0.92)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  introEntryIcon: {
    width: 34,
    height: 34,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(156, 240, 46, 0.1)',
  },
  introEntryIconPrimary: {
    backgroundColor: 'rgba(6, 16, 7, 0.12)',
  },
  introEntryText: {
    flex: 1,
    color: '#EAF8E4',
    fontSize: 13,
    fontFamily: 'Sora_700Bold',
  },
  introEntryTextPrimary: {
    color: '#061007',
  },
  introStatusRail: {
    gap: 6,
    padding: 14,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.035)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.06)',
  },
  introStatusLabel: {
    color: 'rgba(201, 233, 176, 0.72)',
    fontSize: 10,
    fontFamily: 'Sora_700Bold',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  introStatusText: {
    color: 'rgba(234, 248, 228, 0.8)',
    fontSize: 12,
    lineHeight: 19,
    fontFamily: 'Sora_400Regular',
  },
  introArtCard: {
    position: 'relative',
    minHeight: 420,
    borderRadius: 30,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(8, 11, 8, 0.94)',
    borderWidth: 1,
    borderColor: 'rgba(156, 240, 46, 0.12)',
  },
  introArtCardCompact: {
    minHeight: 380,
  },
  introArtPulseOuter: {
    position: 'absolute',
    width: 320,
    height: 320,
    borderRadius: 999,
    backgroundColor: 'rgba(156, 240, 46, 0.16)',
  },
  introArtPulseInner: {
    position: 'absolute',
    width: 420,
    height: 420,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(156, 240, 46, 0.14)',
  },
  introArtBadge: {
    position: 'absolute',
    top: 18,
    left: 18,
    zIndex: 2,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: 'rgba(12, 18, 12, 0.88)',
    borderWidth: 1,
    borderColor: 'rgba(156, 240, 46, 0.16)',
  },
  introArtBadgeDot: {
    width: 8,
    height: 8,
    borderRadius: 999,
    backgroundColor: '#9CF02E',
  },
  introArtBadgeText: {
    color: '#DDF6CD',
    fontSize: 10,
    fontFamily: 'Sora_700Bold',
    textTransform: 'uppercase',
    letterSpacing: 0.7,
  },
  introArtImage: {
    width: '100%',
    maxWidth: 640,
    height: 360,
    marginTop: 24,
  },
  introArtImageCompact: {
    maxWidth: 320,
    height: 300,
    marginTop: 36,
  },
  introArtSpeech: {
    position: 'absolute',
    right: 18,
    bottom: 18,
    maxWidth: 240,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 20,
    backgroundColor: 'rgba(12, 16, 12, 0.9)',
    borderWidth: 1,
    borderColor: 'rgba(156, 240, 46, 0.26)',
  },
  introArtSpeechCompact: {
    left: 16,
    right: 16,
    maxWidth: '100%',
    bottom: 16,
  },
  introArtSpeechTitle: {
    color: '#9CF02E',
    fontSize: 13,
    fontFamily: 'Sora_800ExtraBold',
  },
  introArtSpeechText: {
    marginTop: 6,
    color: '#F3F7EF',
    fontSize: 12,
    lineHeight: 18,
    fontFamily: 'Sora_500Medium',
  },
  actionShell: {
    borderRadius: 18,
  },
  actionPressable: {
    borderRadius: 18,
  },
  primaryAction: {
    shadowColor: '#9CF02E',
    shadowOpacity: 0.24,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 10 },
    elevation: 8,
  },
  secondaryAction: {
    backgroundColor: 'rgba(18, 21, 18, 0.92)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  primaryFill: {
    minHeight: 58,
    borderRadius: 18,
    paddingHorizontal: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  primaryActionText: {
    color: '#07110B',
    fontSize: 15,
    fontFamily: 'Sora_800ExtraBold',
  },
  secondaryFill: {
    minHeight: 58,
    borderRadius: 18,
    paddingHorizontal: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  secondaryActionText: {
    color: '#EEF4E7',
    fontSize: 15,
    fontFamily: 'Sora_700Bold',
  },
  linksRow: {
    gap: 10,
    paddingBottom: 4,
  },
  linksLabel: {
    color: 'rgba(201, 233, 176, 0.72)',
    fontSize: 11,
    fontFamily: 'Sora_700Bold',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    alignSelf: 'center',
  },
  linksWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
  },
  textLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 11,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: 'rgba(255, 255, 255, 0.02)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
  },
  textLinkText: {
    color: 'rgba(234, 248, 228, 0.82)',
    fontSize: 11,
    fontFamily: 'Sora_600SemiBold',
  },
  pressedSoft: {
    opacity: 0.94,
  },
});
