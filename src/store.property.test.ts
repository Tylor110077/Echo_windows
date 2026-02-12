import { describe, it, expect, beforeEach } from 'vitest';
import { useStore } from './store';

describe('AppStore Property Tests', () => {
  beforeEach(() => {
    useStore.getState().reset();
    useStore.setState({
      mode: 'chat',
      inputText: '',
      messages: [],
      currentResponse: '',
      isStreaming: false,
      error: null,
    });
  });

  describe('Mode Property Tests', () => {
    it('should handle mode switching', () => {
      const modes: Array<'edit' | 'chat'> = ['edit', 'chat', 'edit', 'chat'];
      modes.forEach(mode => {
        useStore.getState().setMode(mode);
        expect(useStore.getState().mode).toBe(mode);
      });
    });
  });

  describe('Message Management Property Tests', () => {
    it('should preserve order and content of multiple messages', () => {
      const messages = ['Message 1', 'Message 2', 'Message 3', 'Message 4'];
      messages.forEach(msg => useStore.getState().addMessage(msg));
      
      const storedMessages = useStore.getState().messages;
      expect(storedMessages).toHaveLength(messages.length);
      
      messages.forEach((msg, index) => {
        expect(storedMessages[index].content).toBe(msg);
      });
    });

    it('should concatenate chunks correctly', () => {
      const chunks = ['Hello', ' ', 'world', '!'];
      useStore.getState().setCurrentResponse('');
      
      chunks.forEach(chunk => {
        useStore.getState().appendCurrentResponse(chunk);
      });
      
      expect(useStore.getState().currentResponse).toBe('Hello world!');
    });

    it('should handle multiple conversation rounds', () => {
      const responses = ['Response 1', 'Response 2', 'Response 3'];
      responses.forEach(response => {
        useStore.getState().setCurrentResponse(response);
        useStore.getState().completeCurrentResponse();
      });
      
      const messages = useStore.getState().messages;
      expect(messages).toHaveLength(responses.length);
      
      responses.forEach((response, index) => {
        expect(messages[index].content).toBe(response);
      });
    });

    it('should generate unique IDs for all messages', () => {
      const messages = ['Message 1', 'Message 2', 'Message 3', 'Message 4', 'Message 5'];
      messages.forEach(msg => useStore.getState().addMessage(msg));
      
      const storedMessages = useStore.getState().messages;
      const ids = storedMessages.map(m => m.id);
      const uniqueIds = new Set(ids);
      
      expect(uniqueIds.size).toBe(messages.length);
    });
  });

  describe('Streaming Workflow Property Tests', () => {
    it('should preserve all chunks in streaming workflow', () => {
      const chunks = ['Chunk', ' 1', ', ', 'Chunk', ' 2', ', ', 'Chunk', ' 3'];
      useStore.getState().setIsStreaming(true);
      
      chunks.forEach(chunk => {
        useStore.getState().appendCurrentResponse(chunk);
      });
      
      const expected = chunks.join('');
      expect(useStore.getState().currentResponse).toBe(expected);
      
      useStore.getState().setIsStreaming(false);
      useStore.getState().completeCurrentResponse();
      
      const messages = useStore.getState().messages;
      expect(messages).toHaveLength(1);
      expect(messages[0].content).toBe(expected);
    });
  });

  describe('Reset Property Tests', () => {
    it('should clear all state regardless of previous values', () => {
      useStore.getState().setMode('edit');
      useStore.getState().setInputText('Some input');
      useStore.getState().addMessage('Message 1');
      useStore.getState().addMessage('Message 2');
      useStore.getState().setCurrentResponse('Current response');
      useStore.getState().setIsStreaming(true);
      useStore.getState().setError('Some error');
      
      useStore.getState().reset();
      
      const state = useStore.getState();
      expect(state.inputText).toBe('');
      expect(state.messages).toEqual([]);
      expect(state.currentResponse).toBe('');
      expect(state.isStreaming).toBe(false);
      expect(state.error).toBe(null);
    });
  });
});
