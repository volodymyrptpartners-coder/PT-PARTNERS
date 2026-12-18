
import json
from pathlib import Path
from jflat import flatten, unflatten
from sitegen.core.config import Config

config = Config().load_config()
BASE_PATH = Path('.')

class CompilerJson:
    def __init__(self, config:Config)->None:
        self.config = config


    def compile(self)->None:
        for d_dict in self.config.data_config:
            lang = d_dict['lang']
            template_name = d_dict['template_name']
            prefix = d_dict['prefix'].replace('/','_')

            path_list:list[Path] = [
                BASE_PATH / 'data' / 'common' / 'common.json',
                BASE_PATH / 'data' / 'common' / f'default_{lang}.json',
                BASE_PATH / 'data' / template_name / f'{template_name}.json',
                BASE_PATH / 'data' / template_name / f'{template_name}_{lang}.json',
                BASE_PATH / 'data' / 'prefix' / prefix /  'default.json',
                BASE_PATH / 'data' / 'prefix' / prefix / f'{template_name}_{lang}.json',
            ]
            content = self._unite_jsons(path_list)
            output_file = BASE_PATH / 'data' / 'tmp' / prefix / f'{template_name}_{lang}.json'
            output_file.parent.mkdir(exist_ok=True, parents=True)
            output_file.write_text(content, encoding='utf-8')
            print(f'Created {output_file!s} [OK]')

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
        return self.restore_from_flat(json.dumps(result,indent=2, ensure_ascii=False))


    def make_json_flat(self, data:str)->str:
        normal_data = json.loads(data)
        flat_data = flatten(normal_data)
        return json.dumps(flat_data,indent=2, ensure_ascii=False)

    def restore_from_flat(self, data:str)-> str:
        flat_data = json.loads(data)
        result = unflatten(flat_data)
        return json.dumps(result,indent=2, ensure_ascii=False)



if __name__ == "__main__":
    c_json = CompilerJson(config)
    c_json.compile()
