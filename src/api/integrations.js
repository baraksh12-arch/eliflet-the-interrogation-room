/**
 * Integrations API
 * Exports for various integrations
 */

import { llmApi } from './llm';

export const Core = {
  InvokeLLM: llmApi.invokeLLM.bind(llmApi),
};

export const InvokeLLM = llmApi.invokeLLM.bind(llmApi);

// TODO: Implement these integrations when needed
export const SendEmail = async () => {
  throw new Error('SendEmail not implemented yet');
};

export const UploadFile = async () => {
  throw new Error('UploadFile not implemented yet');
};

export const GenerateImage = async () => {
  throw new Error('GenerateImage not implemented yet');
};

export const ExtractDataFromUploadedFile = async () => {
  throw new Error('ExtractDataFromUploadedFile not implemented yet');
};

export const CreateFileSignedUrl = async () => {
  throw new Error('CreateFileSignedUrl not implemented yet');
};

export const UploadPrivateFile = async () => {
  throw new Error('UploadPrivateFile not implemented yet');
};






