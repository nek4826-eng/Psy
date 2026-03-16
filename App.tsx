import React, { useMemo, useState } from 'react';
import { Alert, FlatList, SafeAreaView, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Audio } from 'expo-av';
import * as Clipboard from 'expo-clipboard';
import { StatusBar } from 'expo-status-bar';
import { RU } from './src/constants/strings';
import { Card, H1, Label, Body, Button } from './src/components/UI';
import { JournalEntry, MoodTag, SourceType } from './src/types/entry';
import { thoughtProcessor, mockTranscribeAudio } from './src/services/thoughtProcessor';
import { useJournalStore } from './src/store/useJournalStore';

type Screen = 'home' | 'inputText' | 'inputVoice' | 'result' | 'history' | 'detail' | 'about';

const moodTags: MoodTag[] = ['спокойно', 'напряжение', 'усталость', 'неуверенность'];

export default function App() {
  const [screen, setScreen] = useState<Screen>('home');
  const [inputText, setInputText] = useState('');
  const [selectedMood, setSelectedMood] = useState<MoodTag | undefined>();
  const [resultDraft, setResultDraft] = useState<JournalEntry | null>(null);
  const [detailId, setDetailId] = useState<string | null>(null);
  const [recording, setRecording] = useState<Audio.Recording | null>(null);

  const entries = useJournalStore((s) => s.entries);
  const addEntry = useJournalStore((s) => s.addEntry);
  const deleteEntry = useJournalStore((s) => s.deleteEntry);
  const getEntryById = useJournalStore((s) => s.getEntryById);

  const detailEntry = useMemo(() => (detailId ? getEntryById(detailId) : undefined), [detailId, entries]);

  const goToInput = (source: SourceType) => {
    setInputText('');
    setSelectedMood(undefined);
    setScreen(source === 'voice' ? 'inputVoice' : 'inputText');
  };

  const processCurrentThought = async (sourceType: SourceType, text?: string) => {
    const baseText = (text ?? inputText).trim();
    if (!baseText) {
      Alert.alert('Нужен текст', 'Добавь короткую мысль для разбора.');
      return;
    }

    const processed = await thoughtProcessor.processThought(baseText);

    setResultDraft({
      id: `${Date.now()}`,
      createdAt: new Date().toISOString(),
      sourceType,
      moodTag: selectedMood,
      ...processed,
    });
    setScreen('result');
  };

  const saveResult = () => {
    if (!resultDraft) return;
    addEntry(resultDraft);
    Alert.alert('Сохранено', 'Запись добавлена в историю.');
    setScreen('history');
  };

  const startRecording = async () => {
    await Audio.requestPermissionsAsync();
    await Audio.setAudioModeAsync({ allowsRecordingIOS: true, playsInSilentModeIOS: true });
    const { recording: r } = await Audio.Recording.createAsync(Audio.RecordingOptionsPresets.HIGH_QUALITY);
    setRecording(r);
  };

  const stopRecordingAndProcess = async () => {
    if (!recording) return;
    await recording.stopAndUnloadAsync();
    setRecording(null);
    const transcription = await mockTranscribeAudio();
    await processCurrentThought('voice', transcription);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar style="dark" />
      {screen === 'home' && (
        <ScrollView contentContainerStyle={styles.container}>
          <H1>{RU.appTitle}</H1>
          <Body>{RU.subtitle}</Body>
          <View style={{ height: 12 }} />
          <Button title={RU.home.recordThought} onPress={() => goToInput('voice')} />
          <Button title={RU.home.typeThought} onPress={() => goToInput('text')} kind="secondary" />
          <Button title={RU.home.history} onPress={() => setScreen('history')} kind="secondary" />
          <Button title={RU.home.settings} onPress={() => setScreen('about')} kind="secondary" />
          <Card>
            <Label>Приватность</Label>
            <Body>{RU.home.privacy}</Body>
          </Card>
          <Card>
            <Label>Важно</Label>
            <Body>{RU.home.disclaimer}</Body>
          </Card>
        </ScrollView>
      )}

      {(screen === 'inputText' || screen === 'inputVoice') && (
        <ScrollView contentContainerStyle={styles.container}>
          <H1>{screen === 'inputVoice' ? RU.input.titleVoice : RU.input.titleText}</H1>
          {screen === 'inputVoice' && (
            <Card>
              <Body>{RU.input.recordingHint}</Body>
              <Body>{RU.input.fallbackHint}</Body>
              <View style={{ height: 10 }} />
              {!recording ? (
                <Button title={RU.input.start} onPress={startRecording} />
              ) : (
                <Button title={RU.input.stop} onPress={stopRecordingAndProcess} />
              )}
            </Card>
          )}

          <Card>
            <Label>Текст (всегда доступен)</Label>
            <TextInput
              style={styles.input}
              multiline
              value={inputText}
              onChangeText={setInputText}
              placeholder={RU.input.placeholder}
              textAlignVertical="top"
            />
          </Card>

          <Card>
            <Label>Тег состояния (необязательно)</Label>
            <View style={styles.moodWrap}>
              {moodTags.map((tag) => (
                <Text key={tag} style={[styles.tag, selectedMood === tag && styles.tagActive]} onPress={() => setSelectedMood(tag)}>
                  {tag}
                </Text>
              ))}
            </View>
          </Card>

          <Button title={RU.input.process} onPress={() => processCurrentThought(screen === 'inputVoice' ? 'voice' : 'text')} />
          <Button title="Назад" onPress={() => setScreen('home')} kind="secondary" />
        </ScrollView>
      )}

      {screen === 'result' && resultDraft && (
        <ScrollView contentContainerStyle={styles.container}>
          <H1>{RU.result.title}</H1>
          <Card>
            <Label>{RU.result.original}</Label>
            <Body>{resultDraft.originalText}</Body>
          </Card>
          <Card>
            <Label>{RU.result.fact}</Label>
            <Body>{resultDraft.fact}</Body>
          </Card>
          <Card>
            <Label>{RU.result.interpretation}</Label>
            <Body>{resultDraft.interpretation}</Body>
          </Card>
          <Card>
            <Label>{RU.result.nextStep}</Label>
            <Body>{resultDraft.nextSmallStep}</Body>
          </Card>
          <Button title={RU.result.save} onPress={saveResult} />
          <Button title={RU.result.copyStep} kind="secondary" onPress={() => Clipboard.setStringAsync(resultDraft.nextSmallStep)} />
          <Button title={RU.result.edit} kind="secondary" onPress={() => { setInputText(resultDraft.originalText); setScreen('inputText'); }} />
          <Button title={RU.result.newEntry} kind="secondary" onPress={() => setScreen('home')} />
        </ScrollView>
      )}

      {screen === 'history' && (
        <View style={[styles.container, { paddingBottom: 0 }]}>
          <H1>{RU.history.title}</H1>
          <FlatList
            data={entries}
            keyExtractor={(item) => item.id}
            ListEmptyComponent={<Body>{RU.history.empty}</Body>}
            renderItem={({ item }) => (
              <Card>
                <Text style={styles.date}>{new Date(item.createdAt).toLocaleString('ru-RU')}</Text>
                <Body>{item.originalText.slice(0, 70)}...</Body>
                <Button title="Открыть" kind="secondary" onPress={() => { setDetailId(item.id); setScreen('detail'); }} />
              </Card>
            )}
          />
          <Button title="На главную" kind="secondary" onPress={() => setScreen('home')} />
        </View>
      )}

      {screen === 'detail' && detailEntry && (
        <ScrollView contentContainerStyle={styles.container}>
          <H1>Запись</H1>
          <Card>
            <Label>{RU.result.original}</Label>
            <Body>{detailEntry.originalText}</Body>
          </Card>
          <Card>
            <Label>{RU.result.fact}</Label>
            <Body>{detailEntry.fact}</Body>
          </Card>
          <Card>
            <Label>{RU.result.interpretation}</Label>
            <Body>{detailEntry.interpretation}</Body>
          </Card>
          <Card>
            <Label>{RU.result.nextStep}</Label>
            <Body>{detailEntry.nextSmallStep}</Body>
          </Card>
          <Button title={RU.detail.duplicate} kind="secondary" onPress={() => { setInputText(detailEntry.originalText); setScreen('inputText'); }} />
          <Button
            title={RU.detail.delete}
            kind="danger"
            onPress={() => {
              deleteEntry(detailEntry.id);
              setScreen('history');
            }}
          />
          <Button title="Назад" kind="secondary" onPress={() => setScreen('history')} />
        </ScrollView>
      )}

      {screen === 'about' && (
        <ScrollView contentContainerStyle={styles.container}>
          <H1>{RU.about.title}</H1>
          <Card><Body>{RU.about.purpose}</Body></Card>
          <Card><Body>{RU.about.privacy}</Body></Card>
          <Card><Body>{RU.about.medical}</Body></Card>
          <Card><Body>{RU.about.crisis}</Body></Card>
          <Card><Body>{RU.about.ai}</Body></Card>
          <Button title="На главную" kind="secondary" onPress={() => setScreen('home')} />
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F5F7FC' },
  container: { padding: 16, paddingBottom: 40 },
  input: {
    minHeight: 100,
    borderWidth: 1,
    borderColor: '#D4DBEE',
    borderRadius: 10,
    padding: 12,
    fontSize: 15,
    backgroundColor: '#fff',
  },
  date: { color: '#5F6B85', fontSize: 12, marginBottom: 6 },
  moodWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  tag: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 14, backgroundColor: '#EAEFFD', color: '#3B4E90', overflow: 'hidden' },
  tagActive: { backgroundColor: '#4C6FFF', color: '#fff' },
});
