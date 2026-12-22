+++
title = '[SK 네트웍스 FAMILY AI 캠프] 39기 4주차 회고'
description = '4주차 회고록'
date = 2026-12-22
draft = false
toc = true
weight = -6
+++

## SKN AI 캠프 4주차

**기간** 2026.12.15. ~ 2026.12.18.

### 1. 이번 주에 배운 것

1차 팀 프로젝트가 끝나고 데이터 분석 수업이 시작됐다. 먼저 numpy를 통해 배열을 다루는 법을 배웠다. 이후에는 pandas를 통해 데이터프레임을 만들고 이를 활용하는 방법을 배웠다. 이후에는 matplotlib과 seaborn으로 데이터를 시각화하하는 방법을 배웠다. 강사님이 제공해주신 데이터를 통해 실습을 따라가보니 활용할 수 있는 방안이 무긍무진할 수 있음을 느꼈다.

#### NumPy 배열에서 `axis` 읽기

`axis=0`을 주면 같은 날 두 지점의 값을 따라 계산하므로 날짜별 합계와 최솟값을 구할 수 있dma. `axis=1`을 주면 한 지점의 사흘치 값을 따라 계산하므로 지점별 합계가 남음.

{{< details summary="날짜별·지점별 판매량 코드와 결과" >}}

```python
import numpy as np

sales = np.array([[3, 5, 2],
                  [4, 1, 6]])
print(sales.sum(axis=0))
print(sales.sum(axis=1))
print(sales.min(axis=0))
```

**실행 결과**

```text
[7 6 8]
[10 11]
[3 1 2]
```

{{< /details >}}

원래 배열에서 평균을 빼면 브로드캐스팅이 적용돼, 각 행의 세 값에서 그 행의 평균이 빠짐. 첫째 행에서는 4를, 둘째 행에서는 2를 뺀 결과.

{{< details summary="행별 평균과 브로드캐스팅 코드와 결과" >}}

```python
import numpy as np

arr = np.array([[2, 4, 6],
                [1, 2, 3]])

avg = np.array([[arr[0, :].mean(axis=None)], [arr[1, :].mean(axis=None)]])

print(avg.shape)
print(arr - avg)
```

**실행 결과**

```text
(2, 1)
[[-2.  0.  2.]
 [-1.  0.  1.]]
```

{{< /details >}}

#### Pandas로 Titanic 데이터 살펴보기

원본 CSV를 `raw_df`에 읽고 복사본 `df`를 만든 후 shape 확인

{{< details summary="Titanic CSV 로드 코드와 결과" >}}

```python
import pandas as pd

# CSV 파일 로드
raw_df = pd.read_csv(DATA_DIR / "titanic.csv")

# 원본은 raw_df에 유지하고, 분석 과정에서는 df 복사본 사용
df = raw_df.copy()

# assert 키워드 : 오른쪽에 작성된 조건식이 True 이여야지만 넘어감
#                 False 이면 AssertionError 발생

assert raw_df.shape == (891,12)
print("입력:", "data/titanic.csv", "shape:", raw_df.shape)
df.head()
```

**실행 결과**

```text
입력: data/titanic.csv shape: (891, 12)

   PassengerId  Survived  Pclass  \
0            1         0       3   
1            2         1       1   
2            3         1       3   
3            4         1       1   
4            5         0       3   

                                                Name     Sex   Age  SibSp  \
0                            Braund, Mr. Owen Harris    male  22.0      1   
1  Cumings, Mrs. John Bradley (Florence Briggs Th...  female  38.0      1   
2                             Heikkinen, Miss. Laina  female  26.0      0   
3       Futrelle, Mrs. Jacques Heath (Lily May Peel)  female  35.0      1   
4                           Allen, Mr. William Henry    male  35.0      0   

   Parch            Ticket     Fare Cabin Embarked  
0      0         A/5 21171   7.2500   NaN        S  
1      0          PC 17599  71.2833   C85        C  
2      0  STON/O2. 3101282   7.9250   NaN        S  
3      0            113803  53.1000  C123        S  
4      0            373450   8.0500   NaN        S  
```

{{< /details >}}

`isna().sum()`으로 열마다 결측치 개수 확인. `isna().mean()`에 100을 곱하면 전체 행 중 결측값이 차지하는 비율을 구할 수 있음.

{{< details summary="열별 결측값 집계 코드와 결과" >}}

```python
missing_summary = pd.DataFrame({
    "missing_count": df.isna().sum(),
    "missing_rate": (df.isna().mean() * 100).round(2),
}).sort_values("missing_count", ascending=False)

missing_summary
```

**실행 결과**

```text
             missing_count  missing_rate
Cabin                  687         77.10
Age                    177         19.87
Embarked                 2          0.22
PassengerId              0          0.00
Name                     0          0.00
Pclass                   0          0.00
Survived                 0          0.00
Sex                      0          0.00
Parch                    0          0.00
SibSp                    0          0.00
Fare                     0          0.00
Ticket                   0          0.00
```

{{< /details >}}


#### `groupby()`로 인원수와 생존율 함께 구하기

생존 여부는 0과 1로 기록돼 있으므로 `sum`이 생존자 수이고, `mean`은 생존율. `size`는 집단의 전체 행 수, `count`는 생존 여부가 기록된 행 수.

{{< details summary="그룹별 생존율 코드와 결과" >}}

```python
# 1. df의 Survived가 결측 없는 0/1인지 확인하세요.
assert df['Survived'].notna().all() and df["Survived"].isin([0, 1]).all()


# 2. survival_table(frame, keys) 함수를 정의해 passengers, survivors, denominator, survival_rate 열을 반환하게 하세요.
def survival_table(frame, keys):
    table = frame.groupby(keys, observed=True)["Survived"].agg(
        passengers="size", survivors="sum", denominator="count", survival_rate="mean")
    return table


# 3. Sex, Pclass, Embarked 각각의 집단 행 수, 생존자 수, 비결측 분모, 평균 생존율을 표시하고 세 Axes에 같은 집단의 생존율을 그리세요. 생존율 축은 0~1로 하고 CI는 생략하세요.
for key in ["Sex", "Pclass", "Embarked"]:
    display(survival_table(df, key))

fig, axes = plt.subplots(1, 3, figsize=(15, 4), constrained_layout=True)

sns.barplot(data=df, x="Sex", y="Survived", hue="Sex", palette="Set2", errorbar=None, legend=False, ax=axes[0])
axes[0].set_title("성별 생존율")
axes[0].set_ylim(0, 1)

sns.barplot(data=df, x="Pclass", y="Survived", hue="Pclass", palette="Set2", errorbar=None, legend=False, ax=axes[1])
axes[1].set_title("객실 등급별 생존율")
axes[1].set_ylim(0, 1)

sns.barplot(data=df, x="Embarked", y="Survived", hue="Embarked", palette="Set2", errorbar=None, legend=False, ax=axes[2])
axes[2].set_title("탑승 항구별 생존율")
axes[2].set_ylim(0, 1)

plt.show()



# 4. Sex와 Pclass 조합의 표는 survival_summary에 저장하세요.
survival_summary = survival_table(df,["Sex","Pclass"])
survival_summary.round(4)
```

**저장된 출력 중 성별·객실 등급별 집계표**

```text
               passengers  survivors  denominator  survival_rate
Sex    Pclass                                                   
female 1               94         91           94         0.9681
       2               76         70           76         0.9211
       3              144         72          144         0.5000
male   1              122         45          122         0.3689
       2              108         17          108         0.1574
       3              347         47          347         0.1354
```

{{< /details >}}

#### 나이 결측값을 두 가지 방법으로 채우기

`transform("median")`이 각 승객에게 해당 집단의 중앙값을 돌려주므로 원래 행에 맞춰 결측값을 채울 수 있음. 객실 번호는 기록 여부로, 탑승 항구는 최빈값으로 채움.

{{< details summary="나이 결측값 대체 코드와 결과" >}}

```python
# 원본 데이터는 유지하고 분석용 복사본에서 결측치 처리
eda_df = raw_df.copy()
eda_df["HasCabin"] = eda_df["Cabin"].notna().astype(int)
# Age는 성별과 객실 등급별 중앙값으로 대체
group_median = eda_df.groupby(["Sex","Pclass"],observed=True)["Age"].transform("median")
# 비교 후보: 전체 중앙값으로 대체
global_age = eda_df.Age.fillna(raw_df.Age.median())
eda_df["AgeFilled"] = eda_df.Age.fillna(group_median).fillna(raw_df.Age.median())
# Embarked는 최빈값으로 대체
embarked_mode = eda_df.Embarked.mode().iloc[0]
eda_df["EmbarkedFilled"] = eda_df.Embarked.fillna(embarked_mode)
print("원본 Age 결측:", raw_df.Age.isna().sum())
print("Embarked 제외 후보 행:", len(raw_df.dropna(subset=["Embarked"])))
comparison = pd.DataFrame({"original":raw_df.Age,"global_median":global_age,"group_median":eda_df.AgeFilled})
display(comparison.agg(["count","mean","median","std"]).round(3))
display(comparison.loc[raw_df.Age.isna()].head())
print("두 대체값이 다른 결측 행:", ((global_age != eda_df.AgeFilled) & raw_df.Age.isna()).sum())
print("처리 후 결측:", eda_df[["AgeFilled","HasCabin","EmbarkedFilled"]].isna().sum().to_dict())
assert raw_df.Age.isna().sum() == 177
```

**실행 결과**

```text
원본 Age 결측: 177
Embarked 제외 후보 행: 889

        original  global_median  group_median
count    714.000        891.000       891.000
mean      29.699         29.362        29.112
median    28.000         28.000        26.000
std       14.526         13.020        13.304

    original  global_median  group_median
5        NaN           28.0          25.0
17       NaN           28.0          30.0
19       NaN           28.0          21.5
26       NaN           28.0          25.0
28       NaN           28.0          21.5

두 대체값이 다른 결측 행: 175
처리 후 결측: {'AgeFilled': 0, 'HasCabin': 0, 'EmbarkedFilled': 0}
```

{{< /details >}}


{{< details summary="파생변수 생성 코드와 결과" >}}

```python
# FamilySize: 본인을 포함한 가족 규모
eda_df["FamilySize"] = eda_df["SibSp"] + eda_df["Parch"] + 1

# IsAlone: 혼자 탑승했는지 여부
eda_df["IsAlone"] = (eda_df["FamilySize"] == 1).astype(int)

# AgeGroup: 나이를 구간형 변수로 변환
eda_df["AgeGroup"] = pd.cut(
    eda_df["AgeFilled"],
    bins=[0, 12, 18, 35, 60, 100],
    labels=["Child", "Teen", "YoungAdult", "Adult", "Senior"],
    include_lowest=True,
)

# LogFare: 요금 분포의 한쪽 치우침을 완화
eda_df["LogFare"] = np.log1p(eda_df["Fare"])

eda_df[["SibSp", "Parch", "FamilySize", "IsAlone", "Age", "AgeFilled", "AgeGroup", "Fare", "LogFare"]].head()
```

**실행 결과**

```text
   SibSp  Parch  FamilySize  IsAlone   Age  AgeFilled    AgeGroup     Fare  \
0      1      0           2        0  22.0       22.0  YoungAdult   7.2500   
1      1      0           2        0  38.0       38.0       Adult  71.2833   
2      0      0           1        1  26.0       26.0  YoungAdult   7.9250   
3      1      0           2        0  35.0       35.0  YoungAdult  53.1000   
4      0      0           1        1  35.0       35.0  YoungAdult   8.0500   

    LogFare  
0  2.110213  
1  4.280593  
2  2.188856  
3  3.990834  
4  2.202765  
```

{{< /details >}}


#### 나이·요금 분포 히스토그램

막대는 구간별 승객 수, 곡선은 분포의 모양을 살펴보기 위한 커널 밀도 추정선.

{{< details summary="히스토그램 코드·결과·그래프·해석" >}}

```python
display(df[["Age","Fare"]].agg(["count","mean","median"]).round(2))
# Age와 Fare의 분포를 히스토그램으로 확인
fig, axes = plt.subplots(1, 2, figsize=(12, 4), constrained_layout=True)

sns.histplot(data=df, x="Age", bins=30, kde=True, color="tab:blue", ax=axes[0])
axes[0].set_title("나이 분포")

sns.histplot(data=df, x="Fare", bins=30, kde=True, color="tab:orange", ax=axes[1])
axes[1].set_title("요금 분포")

axes[0].set_xlabel("나이(세), n=714")
axes[1].set_xlabel("요금(원자료 단위), n=891")
for a in axes:
    a.set_ylabel("승객 수(명)")
plt.show()
```

**저장된 요약 통계**

```text
          Age    Fare
count   714.0  891.00
mean     29.7   32.20
median   28.0   14.45
```

![Titanic 나이와 요금 분포 히스토그램. 왼쪽은 나이가 기록된 714명, 오른쪽은 요금이 기록된 891명의 분포.](../images/titanic-age-fare-histograms.png)


{{< /details >}}

#### 성별·객실 등급과 탑승 항구·객실 등급별 생존율 히트맵



{{< details summary="생존율 히트맵 코드·결과·그래프·해석" >}}

```python
# 건수 교차표와 비율 교차표
for key in ["Sex","Pclass"]:
  counts = pd.crosstab(df[key], df["Survived"])
  rates = pd.crosstab(df[key], df["Survived"], normalize="index")
  display(counts)
  display(rates.round(3))
  assert np.allclose(rates.sum(axis=1),1)
# 평균 생존율 피벗
pivot_sex_pclass = df.pivot_table(index="Sex",columns="Pclass",values="Survived",aggfunc="mean")
pivot_embarked_pclass = df.pivot_table(index="Embarked",columns="Pclass",values="Survived",aggfunc="mean")
for table in [pivot_sex_pclass,pivot_embarked_pclass]:
  display(table.round(3))
fig, axes = plt.subplots(1,2,figsize=(11,4))
for ax,table,title in zip(axes,[pivot_sex_pclass,pivot_embarked_pclass],["성별/등급 생존율","항구/등급 생존율"]):
  sns.heatmap(table, annot=True, fmt=".2f", vmin=0, vmax=1, cmap="magma", ax=ax)
  ax.set_title(title)
plt.show()
```

**저장된 출력 중 생존율 피벗 표**

```text
Pclass      1      2      3
Sex                        
female  0.968  0.921  0.500
male    0.369  0.157  0.135

Pclass        1      2      3
Embarked                     
C         0.694  0.529  0.379
Q         0.500  0.667  0.375
S         0.583  0.463  0.190
```

![Titanic 생존율 히트맵. 왼쪽은 성별과 객실 등급, 오른쪽은 탑승 항구와 객실 등급의 조합.](../images/titanic-survival-heatmaps.png)


{{< /details >}}

### 2. 좋았던 점 (Keep)

- 데이터 내에서 원하는 것에 따라 코드가 달라지고, 달라진 코드를 통해 다양한 방식으로 결과를 이끌어내는 방법을 배웠다.
- 또한, 원하는 결과에 따라 다양한 시각화 방식을 적용할 수 있음을 알게 되었다.

### 3. 개선이 필요한 점 (Problem)

- 예제를 따라가며 실습할 때에는 어느정도 이해한다고 느꼈다.
- 그런데 백지상태에서 직접 데이터를 가공할 생각을 하니 다양한 메서드 기억해내는 것도 쉽지가 않았다.
- 역시나 기본이 중요하다고 느꼈다.

### 4. 개선 방향 (Try)

- 다양한 예제를 만들어 풀어보고자 한다. 간단한 데이터부터 다루는 법을 익혀야 할 것 같다.
- 다음 과목은 머신러닝인데, 이것이 이제까지 배운 것들과 어떻게 연계되는지 알고 싶다.

### 5. 마치며

다음 과목은 머신러닝인데, 이것이 이제까지 배운 것들과 어떻게 연계되는 것인지 알고 싶어졌다.