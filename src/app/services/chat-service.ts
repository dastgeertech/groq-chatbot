import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { environment } from '../../environments/environment';

export interface Message {
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

@Injectable({
  providedIn: 'root'
})
export class ChatService {
  private apiUrl = environment.groqApiUrl;
  private apiKey = environment.groqApiKey;

  constructor(private http: HttpClient) {}

  setApiKey(key: string): void {
    this.apiKey = key;
  }

  sendMessage(messages: Message[]): Observable<any> {
    if (!this.apiKey) {
      return of({
        message: {
          role: 'assistant',
          content: 'Please enter your Groq API key first.'
        }
      });
    }

    const headers = new HttpHeaders({
      'Authorization': `Bearer ${this.apiKey}`,
      'Content-Type': 'application/json'
    });

    const payload = {
      model: 'llama-3.1-8b-instant',
      messages: messages.map(m => ({
        role: m.role,
        content: m.content
      })),
      temperature: 0.7,
      max_tokens: 1024
    };

    return this.http.post<any>(this.apiUrl, payload, { headers }).pipe(
      map(response => {
        console.log('API Response:', response);
        
        if (response.error) {
          throw new Error(response.error.message || 'API error');
        }
        
        let content = 'No response';
        if (response.choices && response.choices.length > 0) {
          const choice = response.choices[0];
          if (choice.message && choice.message.content) {
            content = choice.message.content;
          } else if (choice.delta && choice.delta.content) {
            content = choice.delta.content;
          }
        }
        return { message: { role: 'assistant', content } };
      }),
      catchError(error => {
        console.error('API Error:', error);
        return of({
          message: {
            role: 'assistant',
            content: `Error: ${error.message || 'Failed to get response from API'}`
          }
        });
      })
    );
  }

  private getMockResponse(messages: Message[]): any {
    const lastUserMessage = messages[messages.length - 1]?.content || '';
    
    const mockResponses: { [key: string]: string } = {
      'hello': 'Hello! How can I help you today?',
      'hi': 'Hi there! What can I assist you with?',
      'help': 'I can help you with various tasks. Just ask me anything!',
      'who are you': 'I am an AI chatbot built with Angular 21 and Groq API!',
      'what is angular': 'Angular is a powerful TypeScript-based framework for building web applications.',
      'what is groq': 'Groq is a fast AI inference engine that provides free API access to powerful language models.',
      'default': 'Thank you for your message! I received: "' + lastUserMessage + '". This is a demo response.'
    };

    const lowerMessage = lastUserMessage.toLowerCase();
    let response = mockResponses['default'];

    for (const [key, value] of Object.entries(mockResponses)) {
      if (lowerMessage.includes(key)) {
        response = value;
        break;
      }
    }

    return {
      message: {
        role: 'assistant',
        content: response
      }
    };
  }
}