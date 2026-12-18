import React, { useState } from 'react';
import { TextInput } from 'react-native';
import { Kind, useStore } from '../lib/store';
import { Button, Row, Sheet, T, useTheme } from './kit';
import { FONTS, RADIUS } from './theme';

export function NoteSheet({ visible, onClose, kind, noteKey, label, onSaved }: {
  visible: boolean; onClose: () => void; kind: Kind; noteKey: string; label: string; onSaved?: (msg: string) => void;
}) {
  const t = useTheme();
  const { noteFor, saveNote } = useStore();
  const existing = noteFor(kind, noteKey);
  const [text, setText] = useState(existing?.text ?? '');
  const openFor = visible ? `${kind}:${noteKey}` : '';
  const [shownFor, setShownFor] = useState(openFor);
  if (openFor !== shownFor) {
    setShownFor(openFor);
    if (visible) setText(existing?.text ?? '');
  }

  return (
    <Sheet floating visible={visible} onClose={onClose} title={existing ? 'Edit note' : 'Add note'}>
      <T v="small" soft style={{ marginBottom: 8 }}>{label}</T>
      <TextInput
        value={text}
        onChangeText={setText}
        multiline
        autoFocus
        placeholder="Write what you’re learning…"
        placeholderTextColor={t.textFaint}
        accessibilityLabel="Note text"
        style={{ minHeight: 140, maxHeight: 260, textAlignVertical: 'top', fontFamily: FONTS.reading, fontSize: 17, lineHeight: 26, color: t.text, backgroundColor: t.bg, borderRadius: RADIUS.md, padding: 14, borderWidth: 1, borderColor: t.border }}
      />
      <Row style={{ marginTop: 14, justifyContent: 'flex-end' }}>
        {existing && (
          <Button label="Delete" kind="ghost" onPress={() => { saveNote({ kind, key: noteKey, label, text: '' }); onSaved?.('Note deleted'); onClose(); }} />
        )}
        <Button label="Save note" icon="checkmark" onPress={() => { saveNote({ kind, key: noteKey, label, text }); onSaved?.(text.trim() ? 'Note saved' : 'Note removed'); onClose(); }} />
      </Row>
    </Sheet>
  );
}
