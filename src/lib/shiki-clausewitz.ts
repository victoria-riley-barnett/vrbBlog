import type { LanguageRegistration } from 'shiki';

// Minimal TextMate grammar for Paradox's Clausewitz script, so PDX blocks in
// posts read as code instead of plain text.
export const clausewitz: LanguageRegistration = {
  name: 'clausewitz',
  scopeName: 'source.clausewitz',
  patterns: [
    { include: '#comment' },
    { include: '#string' },
    { include: '#reference' },
    { include: '#assignment' },
    { include: '#keyword' },
    { include: '#number' },
    { include: '#operator' },
  ],
  repository: {
    comment: { match: '#.*$', name: 'comment.line.number-sign.clausewitz' },
    string: { match: '"[^"]*"', name: 'string.quoted.double.clausewitz' },
    reference: {
      match:
        '\\b(?:scope|var|modifier|event|estate_type|child_education|estate|trait):[A-Za-z0-9_]+',
      name: 'constant.language.clausewitz',
    },
    assignment: {
      match: '^\\s*([A-Za-z_][A-Za-z0-9_.]*)\\s*(?==)',
      captures: { 1: { name: 'entity.name.tag.clausewitz' } },
    },
    keyword: {
      match:
        '\\b(?:if|else_if|else|limit|trigger|trigger_if|effect|on_actions|every_character|NOT|OR|AND|yes|no)\\b',
      name: 'keyword.control.clausewitz',
    },
    number: { match: '\\b-?\\d+(?:\\.\\d+)?\\b', name: 'constant.numeric.clausewitz' },
    operator: { match: '>=|<=|!=|==|>|<|=', name: 'keyword.operator.clausewitz' },
  },
};
