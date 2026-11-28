# 최정호 개인 사이트

Hugo와 Codex 테마로 만든 개인 사이트입니다. 홈, 게시물, 프로젝트 페이지를 제공합니다.

## 로컬 미리보기

프로젝트 폴더에서 PowerShell로 실행합니다.

```powershell
.\preview.ps1
```

[로컬 미리보기](http://localhost:1313/)에서 초안을 포함한 사이트를 볼 수 있습니다. `.tools/`에 설치된 도구가 없으면 Hugo와 Dart Sass를 `PATH`에서 사용할 수 있도록 설치합니다. 현재 환경에서는 Hugo 0.170.1과 Dart Sass 1.108.2를 사용합니다.

## 수정할 파일

- 홈 문구와 연락처는 [`content/_index.md`](content/_index.md)
- 게시물과 프로젝트 글은 [`content/blog/`](content/blog/)와 [`content/projects/`](content/projects/)
- 글에 사용하는 공용 이미지는 [`assets/images/`](assets/images/)
- 사이트 설정과 메뉴는 [`hugo.toml`](hugo.toml)
