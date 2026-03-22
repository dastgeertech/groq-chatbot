import { Component, OnInit, ViewChild, ElementRef, AfterViewChecked, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ChatService, Message } from '../../services/chat-service';

@Component({
  selector: 'app-chat-component',
  imports: [CommonModule, FormsModule],
  templateUrl: './chat-component.html',
  styleUrls: ['./chat-component.scss']
})
export class ChatComponent implements OnInit, AfterViewChecked {
  @ViewChild('chatContainer') private chatContainer!: ElementRef;
  
  messages: Message[] = [];
  userInput: string = '';
  userApiKey: string = '';
  apiKey: string = '';
  isLoading: boolean = false;

  constructor(private chatService: ChatService, private cdr: ChangeDetectorRef) {}

  ngOnInit(): void {
    this.messages.push({
      role: 'assistant',
      content: 'Hello! I\'m your AI assistant powered by Groq. How can I help you today?',
      timestamp: new Date()
    });
  }

  ngAfterViewChecked(): void {
    this.scrollToBottom();
  }

  scrollToBottom(): void {
    try {
      this.chatContainer.nativeElement.scrollTop = this.chatContainer.nativeElement.scrollHeight;
    } catch(err) { }
  }

  sendMessage(): void {
    if (!this.userInput.trim() || this.isLoading) {
      return;
    }

    const userMessage: Message = {
      role: 'user',
      content: this.userInput.trim(),
      timestamp: new Date()
    };

    this.messages.push(userMessage);
    this.userInput = '';
    this.isLoading = true;

    this.messages.push({
      role: 'assistant',
      content: 'Thinking...',
      timestamp: new Date()
    });

    this.chatService.sendMessage(this.messages.slice(0, -1)).subscribe({
      next: (response) => {
        this.messages.pop();
        
        const aiMessage: Message = {
          role: 'assistant',
          content: response.message?.content || 'Sorry, I didn\'t get a response.',
          timestamp: new Date()
        };
        this.messages.push(aiMessage);
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error:', error);
        this.messages.pop();
        this.messages.push({
          role: 'assistant',
          content: 'Sorry, something went wrong. Please try again.',
          timestamp: new Date()
        });
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  onKeyPress(event: KeyboardEvent): void {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      this.sendMessage();
    }
  }

  clearChat(): void {
    this.messages = [];
    this.messages.push({
      role: 'assistant',
      content: 'Chat cleared! How can I help you?',
      timestamp: new Date()
    });
  }

  saveApiKey(): void {
    if (this.userApiKey.trim()) {
      this.apiKey = this.userApiKey.trim();
      this.chatService.setApiKey(this.apiKey);
      this.userApiKey = '';
    }
  }

  clearApiKey(): void {
    this.apiKey = '';
    this.chatService.setApiKey('');
  }
}
