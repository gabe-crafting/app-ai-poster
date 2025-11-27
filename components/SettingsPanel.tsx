'use client';

import { useState } from 'react';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Trash2, Plus, Save, X, Edit, Mic, MicOff, Square } from 'lucide-react';
import US from 'country-flag-icons/react/3x2/US';
import RO from 'country-flag-icons/react/3x2/RO';
import DE from 'country-flag-icons/react/3x2/DE';
import FR from 'country-flag-icons/react/3x2/FR';
import { ImprovementOption } from '@/lib/types';
import { useWhisperTranscription } from '@/hooks/useWhisperTranscription';

interface SettingsPanelProps {
  selectedAgent: string;
  setSelectedAgent: (value: string) => void;
  selectedLanguage: string;
  setSelectedLanguage: (value: string) => void;
  limitPost: boolean;
  setLimitPost: (value: boolean) => void;
  characterLimit: number;
  setCharacterLimit: (value: number) => void;
  improvementOptions: ImprovementOption[];
  updateOption: (id: string, updates: Partial<ImprovementOption>) => void;
  addCustomOption: (title: string, instruction: string) => void;
  deleteOption: (id: string) => void;
}

export function SettingsPanel({
  selectedAgent,
  setSelectedAgent,
  selectedLanguage,
  setSelectedLanguage,
  limitPost,
  setLimitPost,
  characterLimit,
  setCharacterLimit,
  improvementOptions,
  updateOption,
  addCustomOption,
  deleteOption,
}: SettingsPanelProps) {
  const [showCustomOption, setShowCustomOption] = useState(false);
  const [customTitle, setCustomTitle] = useState('');
  const [customInstruction, setCustomInstruction] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editInstruction, setEditInstruction] = useState('');

  const {
    isRecording: isCustomRecording,
    isProcessing: isCustomProcessing,
    startRecording: startCustomRecording,
    stopRecording: stopCustomRecording,
  } = useWhisperTranscription({
    onTranscription: (text) => {
      if (!text.trim()) return;
      setCustomInstruction((prev) => `${prev}${text}`);
    },
  });

  const {
    isRecording: isEditRecording,
    isProcessing: isEditProcessing,
    startRecording: startEditRecording,
    stopRecording: stopEditRecording,
  } = useWhisperTranscription({
    onTranscription: (text) => {
      if (!text.trim()) return;
      setEditInstruction((prev) => `${prev}${text}`);
    },
  });

  const handleSaveCustomOption = () => {
    if (customTitle.trim() && customInstruction.trim()) {
      addCustomOption(customTitle, customInstruction);
      
      // Reset form
      setCustomTitle('');
      setCustomInstruction('');
      setShowCustomOption(false);
    }
  };

  const handleCancel = () => {
    setCustomTitle('');
    setCustomInstruction('');
    setShowCustomOption(false);
  };

  const handleEdit = (option: ImprovementOption) => {
    setEditingId(option.id);
    setEditTitle(option.title);
    setEditInstruction(option.instruction);
  };

  const handleSaveEdit = () => {
    if (editingId && editTitle.trim() && editInstruction.trim()) {
      updateOption(editingId, {
        title: editTitle,
        instruction: editInstruction,
      });
      setEditingId(null);
      setEditTitle('');
      setEditInstruction('');
    }
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditTitle('');
    setEditInstruction('');
  };

  return (
    <div className="p-3 border-t space-y-4 max-h-[50vh] overflow-y-auto">
      <div className="text-sm font-semibold">Settings</div>
      
      {/* AI Agent Selector */}
      <div className="space-y-2">
        <Label htmlFor="agent-select" className="text-xs">
          Select Agent
        </Label>
        <Select value={selectedAgent} onValueChange={setSelectedAgent}>
          <SelectTrigger id="agent-select" className="h-9 w-full">
            <SelectValue placeholder="Select AI" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="grok">Grok</SelectItem>
            <SelectItem value="chatgpt">ChatGPT</SelectItem>
            <SelectItem value="deepseek">DeepSeek</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Language Selector */}
      <div className="space-y-2">
        <Label htmlFor="language-select" className="text-xs">
          Preferred Language
        </Label>
        <Select value={selectedLanguage} onValueChange={setSelectedLanguage}>
          <SelectTrigger id="language-select" className="h-9 w-full">
            <SelectValue>
              <div className="flex items-center gap-2">
                {selectedLanguage === 'english' && (
                  <>
                    <US className="w-4 h-3" />
                    <span>English</span>
                  </>
                )}
                {selectedLanguage === 'romanian' && (
                  <>
                    <RO className="w-4 h-3" />
                    <span>Romanian</span>
                  </>
                )}
                {selectedLanguage === 'german' && (
                  <>
                    <DE className="w-4 h-3" />
                    <span>German</span>
                  </>
                )}
                {selectedLanguage === 'french' && (
                  <>
                    <FR className="w-4 h-3" />
                    <span>French</span>
                  </>
                )}
              </div>
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="english">
              <div className="flex items-center gap-2">
                <US className="w-4 h-3" />
                <span>English</span>
              </div>
            </SelectItem>
            <SelectItem value="romanian">
              <div className="flex items-center gap-2">
                <RO className="w-4 h-3" />
                <span>Romanian</span>
              </div>
            </SelectItem>
            <SelectItem value="german">
              <div className="flex items-center gap-2">
                <DE className="w-4 h-3" />
                <span>German</span>
              </div>
            </SelectItem>
            <SelectItem value="french">
              <div className="flex items-center gap-2">
                <FR className="w-4 h-3" />
                <span>French</span>
              </div>
            </SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Limit Post Setting */}
      <div className="space-y-2">
        <div className="flex items-center space-x-2">
          <Checkbox
            id="limit-post"
            checked={limitPost}
            onCheckedChange={(checked) => setLimitPost(checked as boolean)}
          />
          <Label
            htmlFor="limit-post"
            className="text-sm font-normal cursor-pointer"
          >
            Limit post
          </Label>
        </div>
        {limitPost && (
          <div className="ml-6 space-y-1">
            <Label htmlFor="char-limit" className="text-xs text-muted-foreground">
              Character limit
            </Label>
            <Input
              id="char-limit"
              type="number"
              value={characterLimit}
              onChange={(e) => setCharacterLimit(Number(e.target.value))}
              className="h-8"
              min={1}
              max={10000}
            />
          </div>
        )}
      </div>

      {/* Improvement Options */}
      <div className="space-y-3">
        <div className="text-sm font-semibold">Improvement Options</div>
        
        {/* Dynamic Options */}
        {improvementOptions.map((option) => (
          <div key={option.id} className="space-y-2">
            {editingId === option.id ? (
              <div className="space-y-2 p-2 border rounded-md">
                <Input
                  placeholder="Title"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="h-8"
                />
                <Textarea
                  placeholder="Instruction for improvement"
                  value={editInstruction}
                  onChange={(e) => setEditInstruction(e.target.value)}
                  className="min-h-[60px] resize-none"
                  rows={3}
                />
                <div className="flex gap-2 flex-wrap">
                  <Button
                    type="button"
                    size="icon"
                    onClick={handleSaveEdit}
                    disabled={!editTitle.trim() || !editInstruction.trim()}
                    className="h-9 w-9"
                  >
                    <Save className="h-4 w-4" />
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    onClick={handleCancelEdit}
                    className="h-9 w-9"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                  <Button
                    type="button"
                    size="icon"
                    variant={isEditRecording ? 'destructive' : 'outline'}
                    onClick={isEditRecording ? stopEditRecording : startEditRecording}
                    disabled={isEditProcessing}
                    className="h-9 w-9"
                  >
                    {isEditRecording ? (
                      <Square className="h-4 w-4" />
                    ) : isEditProcessing ? (
                      <MicOff className="h-4 w-4" />
                    ) : (
                      <Mic className="h-4 w-4" />
                    )}
                  </Button>
                </div>
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <Checkbox
                  id={option.id}
                  checked={option.enabled}
                  onCheckedChange={(checked) =>
                    updateOption(option.id, { enabled: checked as boolean })
                  }
                />
                <Label
                  htmlFor={option.id}
                  className="text-sm font-normal cursor-pointer flex-1"
                >
                  {option.title}
                </Label>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6"
                  onClick={() => handleEdit(option)}
                >
                  <Edit className="h-3.5 w-3.5" />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6"
                  onClick={() => {
                    const ok = window.confirm('Delete this improvement option?');
                    if (ok) deleteOption(option.id);
                  }}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            )}
          </div>
        ))}

        {/* Add Your Own / Custom Option */}
        <div className="space-y-2">
          {!showCustomOption ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setShowCustomOption(true)}
              className="w-full gap-2"
            >
              <Plus className="h-4 w-4" />
              Add your own
            </Button>
          ) : (
            <div className="space-y-2 p-2 border rounded-md">
              <Input
                placeholder="Title"
                value={customTitle}
                onChange={(e) => setCustomTitle(e.target.value)}
                className="h-8"
              />
              <Textarea
                placeholder="Instruction for improvement"
                value={customInstruction}
                onChange={(e) => setCustomInstruction(e.target.value)}
                className="min-h-[60px] resize-none"
                rows={3}
              />
              <div className="flex gap-2 flex-wrap">
                <Button
                  type="button"
                  size="icon"
                  onClick={handleSaveCustomOption}
                  disabled={!customTitle.trim() || !customInstruction.trim()}
                  className="h-9 w-9"
                >
                  <Save className="h-4 w-4" />
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  onClick={handleCancel}
                  className="h-9 w-9"
                >
                  <X className="h-4 w-4" />
                </Button>
                <Button
                  type="button"
                  size="icon"
                  variant={isCustomRecording ? 'destructive' : 'outline'}
                  onClick={isCustomRecording ? stopCustomRecording : startCustomRecording}
                  disabled={isCustomProcessing}
                  className="h-9 w-9"
                >
                  {isCustomRecording ? (
                    <Square className="h-4 w-4" />
                  ) : isCustomProcessing ? (
                    <MicOff className="h-4 w-4" />
                  ) : (
                    <Mic className="h-4 w-4" />
                  )}
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

