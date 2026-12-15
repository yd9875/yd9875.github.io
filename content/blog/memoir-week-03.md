+++
title = '[SK 네트웍스 FAMILY AI 캠프] 39기 3주차 회고 + 1차 팀 프로젝트'
description = '3주차 학습 회고록'
date = 2026-12-15
draft = false
toc = true
weight = -5
+++


## SKN AI 캠프 3주차 + 1차 팀 프로젝트
**기간** 2026.12.07. ~ 2026.12.14.

### 1. 이번 주에 배운 것 + 1차 팀 프로젝트
#### 학습내용
- 이번 주에는 지나느 주의 MySQL 기초에 이어 다양한 종류의 `join` 과 `subquery` 등을 활용하여 여러 테이블에 걸친 데이터를 다루는 법을 배웠다.
- 또한, ERD와 정규화 실습을 통해 데이터를 어떻게 나눠 담을지 조금이나마 맛을 볼 수 있었다.
- 이어서, API 응답 혹은 스크래핑과 크롤링을 통해 웹에서 원하는 정보를 얻어오는 방법을 배웠다.
  - 최근 사이트들의 규제로 인해 스크래핑과 크롤링이 어려워진 점은 조금 안타까웠다.
  - 하지만, 다양한 플랫폼에서 API를 제공하는 것을 확인할 수 있었다.
  - 공식적으로 규정된 방식과 범위의 정보를 수집할 수 있게 한다는 점이 오히려 좋을 수도 있겠다는 생각이 들었다.

#### 1차 팀 프로젝트
- https://github.com/SKNETWORKS-FAMILY-AICAMP/SKN39-1st-2Team.git
- 정신 없이 파이썬과 db를 배우다보니 어느새 1차 팀 프로젝트의 시간이 다가왔다.
- '자동차'라는 큰 주제 속에서 프로젝트 주제를 정하는 것부터 어려웠지만 팀원들이 있었기에 수월하게 프로젝트를 마칠 수 있었다.
- 실제로 수집한 데이터를 가공하고, 이러한 데이터를 필요에 맞게 가시화하는 과정이 너무나 흥미로웠다.
- 나는 팀에서 중고차 관련 데이터 수집 및 테이블 구축과 streamlit 웹앱 ui 설계를 맡았다.
  - 파이썬이 객체지향적인 언어라는 것을 활용해 내 역량 안에서 나름의 체계를 갖춘 ui 아키텍처를 구성했다고 생각한다.
  ![ui 아키텍처](/images/a01.png)  


### 2. 좋았던 점 (Keep)

- 이제까지 학습한 내용들을 팀 프로젝트를 통해 구현해볼 수 있었던 것은 값진 경험이었다.
- 수집한 데이터를 바탕으로 테이블을 어떻게 나눌 것이며, 어떠한 목적성을 가지고 데이터를 활용할지 고민해보는 과정은 힘들지만 유익한 시간이었다.
  - 참고로 열정적이었던 팀원들 덕분에 우리 팀은 방대한 양의 데이터를 수집할 수 있었다.
  ![carsdb erd](/images/carsdb.png)
  ![safetydb erd](/images/safetydb.png)
  - 도저히 `Foreign Key`와 reference로 모든 테이블을 엮기에는 어려움이 많아서 ui를 구성하면서 쿼리문을 통해 원하는 데이터를 불러오는 방식을 택했다.

  <details>
  <summary>✅쿼리문 펼쳐보기!</summary>

    ```python
    # 화면별 읽기 전용 쿼리와 데이터 필드 매핑
    QUERIES = {
        "counts": """
            SELECT COUNT(DISTINCT brand) AS makers, COUNT(DISTINCT brand, model) AS models,
                '신차 모델' AS model_label,
                (SELECT COUNT(*) FROM carsdb.used_cars_tbl) AS used_listings
            FROM carsdb.newcar_models WHERE COALESCE(discontinued, 0) <> 1
        """,
        "counts_without_catalog": """
            SELECT COUNT(DISTINCT maker) AS makers, COUNT(DISTINCT maker, model_name) AS models,
                '기준 차량 모델' AS model_label,
                (SELECT COUNT(*) FROM carsdb.used_cars_tbl) AS used_listings
            FROM carsdb.all_cars
        """,
        "new": """
            SELECT m.id, m.brand AS maker, m.model, m.fuelLabel AS fuel, m.vehicleClass AS vehicle_class,
                m.asOf AS as_of, m.discontinued, m.verifiedAt AS verified_at, m.notice,
                m.evSubsidyNational AS subsidy, s.marketName AS market_name, s.modelYear AS model_year,
                s.fuelEff AS efficiency_note, s.lengthMm AS length_mm, s.widthMm AS width_mm,
                s.heightMm AS height_mm, s.wheelbaseMm AS wheelbase_mm, s.weightKg AS weight_kg,
                s.engineCc AS displacement, s.seats, s.basis,
                t.min_price, t.trim_names
            FROM carsdb.newcar_models m
            LEFT JOIN carsdb.newcar_models_specs s ON s.model_id = m.id
            LEFT JOIN (
                SELECT model_id, MIN(NULLIF(price, 0)) AS min_price,
                    GROUP_CONCAT(label ORDER BY trim_pk SEPARATOR ' ') AS trim_names
                FROM carsdb.newcar_models_trims GROUP BY model_id
            ) t ON t.model_id = m.id
            ORDER BY m.brand, m.model, m.fuelLabel, m.id
        """,
        "used": """
            SELECT u.used_idx AS id, u.maker, u.model_name AS model, u.trim_name AS trim,
                u.listing_title AS title, u.model_year, u.mileage_km AS mileage,
                u.price_krw AS price, u.fuel, u.transmission, u.color, u.region,
                u.dealer_com AS dealer, u.listed_date, u.detail_url, u.collected_at_kst,
                c.vehicle_types
            FROM carsdb.used_cars_tbl u
            LEFT JOIN (
                SELECT BINARY maker AS maker_key, BINARY model_name AS model_key,
                    GROUP_CONCAT(DISTINCT vehicle_type ORDER BY vehicle_type SEPARATOR ' / ') AS vehicle_types
                FROM carsdb.all_cars WHERE vehicle_type IS NOT NULL AND vehicle_type <> '기타'
                GROUP BY BINARY maker, BINARY model_name
            ) c ON c.maker_key = BINARY u.maker AND c.model_key = BINARY u.model_name
            ORDER BY u.used_idx
        """,
        "efficiency": """
            SELECT HEX(spec_id) AS id, brand AS maker, model, fuel_type AS fuel, transmission,
                powertrain_type AS powertrain, vehicle_category AS vehicle_class,
                rated_efficiency AS combined, city_efficiency AS city, highway_efficiency AS highway,
                co2_g_per_km AS co2, range_per_charge_km AS charge_range, displacement_cc AS displacement,
                efficiency_grade, release_year, record_source,
                annual_energy_cost_file_krw AS published_energy_cost,
                annual_energy_cost_api_krw AS api_energy_cost
            FROM carsdb.vehicle_fuel_efficiency
            ORDER BY brand, model, spec_id
        """,
        "insurance": """
            SELECT id, maker, model_name AS model, vehicle_type AS vehicle_class,
                maker_type, grade, release_date, remarks
            FROM carsdb.all_cars
            WHERE grade IS NOT NULL
            ORDER BY grade DESC, maker, model_name, id
        """,
        "iihs": """
            SELECT id, vehicle_type, model_name AS model, award, detail_url
            FROM carsdb.iihs_safety_ratings
            ORDER BY id
        """,
        "kncap": """
            SELECT assessment_id AS id, assessment_year AS rating_year, brand AS maker, model, source_title,
                overall_grade, overall_score_reported, crash_percent, road_user_percent, crash_prevention_percent,
                crash_stars, road_user_stars, crash_prevention_stars, source_url
            FROM carsdb.kncap_official_assessments
            ORDER BY overall_grade IS NULL, overall_grade ASC, assessment_year DESC, brand, model, assessment_id
        """,
        "used_models": """
            SELECT DISTINCT maker, model_name AS model
            FROM carsdb.used_cars_tbl
            WHERE maker IS NOT NULL AND model_name IS NOT NULL
            ORDER BY maker, model_name
        """,
        "hotspot_years": """
            SELECT DISTINCT stat_year AS year FROM safetydb.traffic_accident_hotspots ORDER BY 1 DESC
        """,
        "hotspots": """
            SELECT a.spot_code AS id, a.stat_year AS year, r.province, r.district, a.source_region_name,
                a.spot_name AS location, a.accident_count AS accidents, a.casualty_count AS casualties,
                a.death_count AS deaths, a.serious_injury_count AS serious, a.minor_injury_count AS minor,
                a.reported_injury_count AS reported, a.longitude, a.latitude
            FROM safetydb.traffic_accident_hotspots a
            LEFT JOIN safetydb.safety_hotspot_region r USING (stat_year, spot_code)
            WHERE a.stat_year = %s
            ORDER BY a.spot_code
        """,
        "safety_index": """
            SELECT stat_year AS year, province, district, district_group, overall_score, group_rank,
                overall_grade, commercial_vehicle_score, commercial_vehicle_grade,
                bicycle_motorcycle_score, bicycle_motorcycle_grade, pedestrian_score, pedestrian_grade,
                vulnerable_user_score, vulnerable_user_grade, driver_score, driver_grade,
                road_environment_score, road_environment_grade
            FROM safetydb.traffic_safety_index
            ORDER BY stat_year DESC, province, district
        """,
        "traffic_regions": """
            SELECT province, district FROM safetydb.safety_region ORDER BY province, district
        """,
        "local_traffic_years": """
            WITH region AS (SELECT %s AS province, %s AS district)
            SELECT stat_year AS year FROM safetydb.traffic_accidents_by_hour JOIN region USING (province, district)
            UNION
            SELECT stat_year FROM safetydb.safety_hotspot_region JOIN region USING (province, district)
            UNION
            SELECT stat_year FROM safetydb.traffic_safety_index JOIN region USING (province, district)
            UNION
            SELECT stat_year FROM safetydb.traffic_accidents_by_road_shape JOIN region USING (province, district)
            UNION
            SELECT stat_year FROM safetydb.traffic_accidents_by_vehicle_type JOIN region USING (province, district)
            UNION
            SELECT stat_year FROM safetydb.accident_district_stats JOIN region USING (province, district)
            ORDER BY year DESC
        """,
        "local_hourly_accidents": """
            SELECT start_hour, accident_count, death_count, injury_count
            FROM safetydb.traffic_accidents_by_hour
            WHERE province = %s AND district = %s AND stat_year = %s
            ORDER BY start_hour
        """,
        "local_injury_trend": """
            SELECT stat_year AS year, serious_injury_count, minor_injury_count
            FROM safetydb.traffic_accidents_annual_by_severity
            WHERE province = %s AND district = %s
            ORDER BY stat_year
        """,
        "local_annual_injury_totals": """
            SELECT stat_year AS year, SUM(injury_count) AS injury_count
            FROM safetydb.traffic_accidents_by_hour
            WHERE province = %s AND district = %s
            GROUP BY stat_year
            ORDER BY stat_year
        """,
        "local_road_shape_accidents": """
            SELECT c.road_shape_group, s.road_shape, s.accident_count, s.death_count, s.injury_count
            FROM safetydb.traffic_accidents_by_road_shape s
            JOIN safetydb.safety_road_shape c USING (road_shape)
            WHERE s.province = %s AND s.district = %s AND s.stat_year = %s
            ORDER BY c.road_shape_group, s.road_shape
        """,
        "local_vehicle_type_accidents": """
            SELECT at_fault_vehicle_type, accident_count
            FROM safetydb.traffic_accidents_by_vehicle_type
            WHERE province = %s AND district = %s AND stat_year = %s
            ORDER BY accident_count DESC, at_fault_vehicle_type
        """,
        "local_district_accident_stats": """
            SELECT CASE WHEN s.category_axis = '차량용도' THEN REPLACE(s.category_code, '|', ' · ')
                        ELSE c.display_name END AS category,
                s.accident_count, s.death_count, s.injury_count
            FROM safetydb.accident_district_stats s
            JOIN safetydb.accident_category c USING (category_axis, category_code)
            WHERE s.province = %s AND s.district = %s AND s.stat_year = %s AND s.category_axis = %s
            ORDER BY s.accident_count DESC, s.category_code
        """,
        "national_accident_cross_stats": """
            SELECT s.stat_year AS year, s.aggregation_type, s.category_axis_a, s.category_axis_b,
                CASE WHEN s.category_axis_a = '차량용도' THEN REPLACE(s.category_code_a, '|', ' · ')
                        ELSE a.display_name END AS category_a,
                b.display_name AS category_b, a.numeric_code AS sort_a, b.numeric_code AS sort_b,
                s.accident_count
            FROM safetydb.accident_national_cross_stats s
            JOIN safetydb.accident_category a ON (a.category_axis, a.category_code) = (s.category_axis_a, s.category_code_a)
            JOIN safetydb.accident_category b ON (b.category_axis, b.category_code) = (s.category_axis_b, s.category_code_b)
            ORDER BY s.stat_year DESC, s.aggregation_type
        """,
        "province_period_accident_stats": """
            SELECT p.period_id, p.start_year, p.end_year, c.display_name AS province,
                s.accident_count, s.major_accident_count, s.serious_passenger_accident_count,
                s.serious_freight_accident_count, s.death_count
            FROM safetydb.accident_province_period_stats s
            JOIN safetydb.dim_period p USING (period_id)
            JOIN safetydb.accident_category c ON (c.category_axis, c.category_code) = (s.province_axis, s.province_code)
            ORDER BY p.end_year DESC, p.start_year DESC, s.major_accident_count DESC, s.province_code
        """,
        "novice_accident_patterns": """
            SELECT p.period_id, p.start_year, p.end_year, g.display_name AS gender, h.display_name AS time_slot,
                v.display_name AS vehicle_type, r.display_name AS road_shape, s.accident_count
            FROM safetydb.accident_driver_context d
            JOIN safetydb.dim_period p ON p.period_id = d.period_id
            JOIN safetydb.accident_driver_environment_stats s ON s.context_id = d.context_id
            JOIN safetydb.accident_category g ON (g.category_axis, g.category_code) = (d.gender_axis, d.gender_code)
            JOIN safetydb.accident_category h ON (h.category_axis, h.category_code) = (d.time_slot_axis, d.time_slot_code)
            JOIN safetydb.accident_category v ON (v.category_axis, v.category_code) = (d.vehicle_type_axis, d.vehicle_type_code)
            JOIN safetydb.accident_category r ON (r.category_axis, r.category_code) = (s.environment_axis, s.environment_code)
            WHERE d.experience_axis = '경력' AND d.experience_code = '1' AND s.environment_axis = '도로형태'
            ORDER BY p.end_year DESC, p.start_year DESC, h.numeric_code
        """,
        "road_risk_years": """
            SELECT DISTINCT stat_year AS year FROM safetydb.road_segment_safety_risk ORDER BY stat_year DESC
        """,
        "road_risk_ranking": """
            SELECT segment_link_id, road_risk_index, geometry_wkt,
                fatal_accident_count + serious_injury_accident_count + minor_injury_accident_count
                    + reported_injury_accident_count AS accident_count
            FROM safetydb.road_segment_safety_risk
            WHERE stat_year = %s
            ORDER BY road_risk_index DESC, segment_link_id
            LIMIT 100
        """,
    }

    # 신차 모델에 연결된 트림·기본 품목·선택품목 조회
    MODEL_DETAILS = {
        "trims": """
            SELECT trim_pk, id, label, price, basedOn AS parent, colors, evSubsidyNational AS subsidy
            FROM carsdb.newcar_models_trims WHERE model_id = %s ORDER BY trim_pk
        """,
        "includes": """
            SELECT trim_pk, includes FROM carsdb.newcar_models_includes
            WHERE model_id = %s ORDER BY include_pk
        """,
        "options": """
            SELECT trim_pk, id, label, price, hint, details, excludes
            FROM carsdb.newcar_models_options WHERE model_id = %s ORDER BY option_pk
        """,
    }
    ```
    </details>

### 3. 개선이 필요한 점 (Problem)

- 이번 3주차와 팀 프로젝트는 기초가 정말 중요하다고 느끼는 기간이었다.
  - 수업 시간에는 이해한 것 같았지만, 막상 실제로 적용하려는 시도에서는 막히는 것들이 많았다.
  - 수집한 데이터에 맞게 `DDL`을 통해 테이블을 만드는 것도 단순하지만은 않았다.
  - 다른 팀원들이 수집한 데이터와의 연계를 생각하려니 신중해질 수 밖에 없었다.

### 4. 개선 방향 (Try)

- 앞으로 배워야 할 것들이 많은데 파이썬과 SQL에 대한 꾸준한 복습은 필수일 것 같다.
  - 혼자서 끙끙대기보다는 부트캠프 내 스터디를 적극 참여하고자 한다.
- 실제적인 적용이 굉장히 중요하다고 느꼈다. 예제와 실제 데이터를 통한 실습을 꾸준히 하고자 한다.

### 5. 마치며

한 단위기간이 끝났다.
다음 과목인 데이터 분석, 머신러닝, 딥러닝이 어려울 것 같긴 하지만
이번에는 '어떻게 적용할 것인가' 고민하면서 수업에 임해보고자 한다.