import ctranslate2 as ct, sentencepiece as sp, json, sys
from huggingface_hub import snapshot_download
model=snapshot_download("mydubber-org/m2m100-418M-ct2-int8",allow_patterns=['*.json','*.bin','*.model','*.txt'])
codec=sp.SentencePieceProcessor(model_file=model+'/sentencepiece.bpe.model')
engine=ct.Translator(model,device='cpu',compute_type='int8',intra_threads=4)
lang=sys.argv[1]
src=json.load(open('scripts/strings.json'))
out=[]
for i in range(0,len(src),32):
    batch=src[i:i+32]
    ins=[['__en__']+codec.encode(s,out_type=str)+['</s>'] for s in batch]
    res=engine.translate_batch(ins,target_prefix=[['__'+lang+'__'] for _ in ins],beam_size=2,max_decoding_length=230,no_repeat_ngram_size=5)
    out.extend(codec.decode(r.hypotheses[0][1:]) for r in res)
print('Translated',len(out),'strings')
json.dump(out,open('candidates.json','w'),ensure_ascii=False)
