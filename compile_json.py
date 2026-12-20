from __future__ import annotations

import json
from pathlib import Path
from jflat import flatten, unflatten
import yaml

BASE_PATH = Path('.')



class CompilerJson:
    def __init__(self, config_file:str='sitegen.yaml')->None:
        self.config_file = config_file

    def setup(self)->CompilerJson:
        config_path = Path(self.config_file)
        raw_config_yaml = config_path.read_text(encoding="utf-8")
        config = yaml.safe_load(raw_config_yaml)
        self.data_config = config['data_config']
        return self

    def _get_path_list(self, prefix:str, site_name:str, template_name:str, lang:str)->list[Path]:
        return [
                BASE_PATH / 'data' / 'common' / 'common.json',
                BASE_PATH / 'data' / 'common' / f'default_{lang}.json',
                BASE_PATH / 'data' / 'template' / f'{template_name}.json',
                BASE_PATH / 'data' / 'template' / f'{template_name}_{lang}.json',
                BASE_PATH / 'data' / 'template' / prefix / f"{ site_name }.json",
            ]

    def _write_content(self,content:str, prefix:str, site_name:str)->None:
            output_file = BASE_PATH / 'data' / 'tmp' / prefix / f"{ site_name }.json"
            output_file.parent.mkdir(exist_ok=True, parents=True)
            output_file.write_text(content, encoding='utf-8')
            print(f'Created {output_file!s} [OK]')



    def compile(self)->None:
        for config_item in self.data_config:
            lang = config_item['lang']
            template_name = config_item['template_name']
            prefix =  config_item['prefix'].lstrip('/')
            site_name = config_item['site_name'].lstrip('/')

            path_list = self._get_path_list(template_name=template_name,lang=lang,prefix=prefix,site_name=site_name)

            content = self._unite_jsons(path_list)
            content = self._restore_from_flat(content)
            self._write_content(content=content, prefix=prefix, site_name=site_name)


    def _unite_jsons(self, path_list: list[Path])->str:
        result = {}
        for file_path in path_list:
            file_dir = file_path.parent
            file_dir.mkdir(exist_ok=True, parents=True)

            if not file_path.is_file():
                print(f'JSON not found {file_path!s} [SKIP]')
                continue
            print(f'JSON found {file_path!s} [OK]')
            raw_data = file_path.read_text(encoding="utf-8")
            data = json.loads(raw_data)
            if not isinstance(data, dict):
                raise ValueError(f"{file_path.name} must contain a JSON object")

            duplicates = result.keys() & data.keys()
            if duplicates:
                raise ValueError(f"Duplicate keys in {file_path.name}: {sorted(duplicates)}")

            result.update(data)
        return json.dumps(result,indent=2, ensure_ascii=False)


    def _make_json_flat(self, data:str)->str:
        normal_data = json.loads(data)
        flat_data = flatten(normal_data)
        return json.dumps(flat_data,indent=2, ensure_ascii=False)

    def _restore_from_flat(self, data:str)-> str:
        flat_data = json.loads(data)
        result = unflatten(flat_data)
        return json.dumps(result,indent=2, ensure_ascii=False)



if __name__ == "__main__":
    c_json = CompilerJson().setup()
    c_json.compile()
