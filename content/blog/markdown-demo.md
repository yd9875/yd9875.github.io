+++
title = '[참고] Markdown 문법 예시'
description = 'Codex 블로그에서 Markdown 문법이 어떻게 표시되는지 보여주는 예시 글입니다.'
date = 2026-11-27
draft = false
toc = true
weight = -1
+++

# 큰 제목
## 텍스트와 링크

**굵게**, *기울임*, ~~취소선~~, `인라인 코드`를 문단 안에서 쓸 수 있습니다.[^markdown]

[게시물 목록](/blog/), [강조가 들어간 **링크**](https://gohugo.io "Hugo"), 그리고 https://gohugo.io 같은 자동 링크도 지원합니다.

### 제목의 *강조*와 `코드`

#### 네 번째 수준 제목

##### 다섯 번째 수준 제목

###### 여섯 번째 수준 제목

## 목록과 인용문

1. 순서가 있는 목록
   - 하위 항목
   - [x] 완료한 작업
   - [ ] 진행할 작업
2. 다음 항목

> 인용문 안에도 **강조**, 링크, 목록을 쓸 수 있습니다.
>
> > 인용문을 중첩할 수 있습니다.

> [!TIP]
> 제목 옆 `#`을 누르면 해당 제목으로 바로 이동합니다.

## 표와 코드 블록

| 문법 | 적용 예시 | 열 정렬 |
| :--- | :---: | ---: |
| 강조 | **굵게** | 1 |
| 코드 | `npm run build` | 2 |

| 파일 이름 | 주요 옵션 | 출력 형식 | 처리 결과 |
| --- | --- | --- | --- |
| `long-markdown-filename-for-horizontal-scroll.md` | `--output-directory` | `static-site-directory` | `build-complete` |

```javascript
const message = "블로그에서 길이가 긴 코드 줄은 모바일에서도 코드 블록 안에서 가로로 스크롤할 수 있습니다.";
console.log(message);
```

~~도입 예정~~ 적용 완료. 아래 명령은 언어를 지정하지 않은 코드 블록입니다.

```
hugo server --buildDrafts
```

---

## 이미지와 수식

![GitHub 아이콘](/svg/github.svg)

![샘플 이미지](/images/mood_meter.jpg)


문장 안에서는 `\(...\)`로 수식을 작성합니다. 예를 들어 \(x^2 + y^2 = z^2\)입니다.

별도 줄에 `$$`로 감싸면 블록 수식이 됩니다.

$$
\sum_{k=1}^{n} k = \frac{n(n+1)}{2}
$$

Markdown
: 제목, 목록, 링크를 일반 텍스트로 작성하는 형식입니다.

[^markdown]: 각주 링크를 누르면 이 설명으로 이동합니다.
