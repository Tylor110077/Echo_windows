import { describe, it, expect, beforeEach } from 'vitest';
import { useStore } from './store';

describe('AppStore', () => {
  beforeEach(() => {
    // Reset store to initial state before each test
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

  describe('Initial State', () => {
    it('should have correct initial state', () => {
      const state = useStore.getState();
      expect(state.mode).toBe('chat');
      expect(state.inputText).toBe('');
      expect(state.messages).toEqual([]);
      expect(state.currentResponse).toBe('');
      expect(state.isStreaming).toBe(false);
      expect(state.error).toBe(null);
    });
  });

  describe('setMode', () => {
    it('should switch between modes', () => {
      useStore.getState().setMode('edit');
      expect(useStore.getState().mode).toBe('edit');
      
      useStore.getState().setMode('chat');
      expect(useStore.getState().mode).toBe('chat');
    });
  });

  describe('setInputText', () => {
    it('should update input text and handle empty string', () => {
      useStore.getState().setInputText('First text');
      expect(useStore.getState().inputText).toBe('First text');
      
      useStore.getState().setInputText('');
      expect(useStore.getState().inputText).toBe('');
    });
  });

  describe('Message Management', () => {
    it('should add messages to the list', () => {
      useStore.getState().addMessage('First message');
      useStore.getState().addMessage('Second message');
      
      const messages = useStore.getState().messages;
      expect(messages).toHaveLength(2);
      expect(messages[0].content).toBe('First message');
      expect(messages[1].content).toBe('Second message');
    });

    it('should set and append to current response', () => {
      useStore.getState().setCurrentResponse('Hello');
      expect(useStore.getState().currentResponse).toBe('Hello');
      
      useStore.getState().appendCurrentResponse(' world');
      expect(useStore.getState().currentResponse).toBe('Hello world');
    });

    it('should complete current response and move to messages', () => {
      useStore.getState().setCurrentResponse('Test response');
      useStore.getState().completeCurrentResponse();
      
      const messages = useStore.getState().messages;
      expect(messages).toHaveLength(1);
      expect(messages[0].content).toBe('Test response');
      expect(useStore.getState().currentResponse).toBe('');
    });

    it('should not add empty responses to messages', () => {
      useStore.getState().setCurrentResponse('');
      useStore.getState().completeCurrentResponse();
      
      expect(useStore.getState().messages).toHaveLength(0);
    });

    it('should clear all messages', () => {
      useStore.getState().addMessage('Message 1');
      useStore.getState().addMessage('Message 2');
      useStore.getState().setCurrentResponse('Current');
      
      useStore.getState().clearMessages();
      
      expect(useStore.getState().messages).toHaveLength(0);
      expect(useStore.getState().currentResponse).toBe('');
    });
  });

  describe('setIsStreaming', () => {
    it('should toggle streaming state', () => {
      useStore.getState().setIsStreaming(true);
      expect(useStore.getState().isStreaming).toBe(true);
      
      useStore.getState().setIsStreaming(false);
      expect(useStore.getState().isStreaming).toBe(false);
    });
  });

  describe('setError', () => {
    it('should set and clear error messages', () => {
      useStore.getState().setError('Test error');
      expect(useStore.getState().error).toBe('Test error');
      
      useStore.getState().setError(null);
      expect(useStore.getState().error).toBe(null);
    });
  });

  describe('reset', () => {
    it('should reset all state to initial values', () => {
      useStore.getState().setMode('edit');
      useStore.getState().setInputText('Some text');
      useStore.getState().addMessage('Some message');
      useStore.getState().setCurrentResponse('Some response');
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

  describe('Streaming Workflow', () => {
    it('should handle complete streaming workflow', () => {
      // Start streaming
      useStore.getState().setIsStreaming(true);
      useStore.getState().appendCurrentResponse('Hello');
      useStore.getState().appendCurrentResponse(' world');
      
      expect(useStore.getState().currentResponse).toBe('Hello world');
      expect(useStore.getState().isStreaming).toBe(true);
      
      // Complete streaming
      useStore.getState().setIsStreaming(false);
      useStore.getState().completeCurrentResponse();
      
      expect(useStore.getState().messages).toHaveLength(1);
      expect(useStore.getState().messages[0].content).toBe('Hello world');
      expect(useStore.getState().currentResponse).toBe('');
    });
  });

  describe('Multiple Conversations', () => {
    it('should handle multiple conversation rounds', () => {
      // First conversation
      useStore.getState().setCurrentResponse('Response 1');
      useStore.getState().completeCurrentResponse();
      
      // Second conversation
      useStore.getState().setCurrentResponse('Response 2');
      useStore.getState().completeCurrentResponse();
      
      // Third conversation
      useStore.getState().setCurrentResponse('Response 3');
      useStore.getState().completeCurrentResponse();
      
      const messages = useStore.getState().messages;
      expect(messages).toHaveLength(3);
      expect(messages[0].content).toBe('Response 1');
      expect(messages[1].content).toBe('Response 2');
      expect(messages[2].content).toBe('Response 3');
    });
  });

  describe('Mode Switching', () => {
    it('should preserve messages when switching modes', () => {
      useStore.getState().setMode('chat');
      useStore.getState().addMessage('Chat message');
      
      useStore.getState().setMode('edit');
      
      expect(useStore.getState().messages).toHaveLength(1);
      expect(useStore.getState().messages[0].content).toBe('Chat message');
    });
  });
});
