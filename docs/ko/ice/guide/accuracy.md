---
description: "ICE 분석 엔진과 신뢰도: The Sleuth Kit·libewf·YARA-X 기반 구조, NIST CFReDS·DFTT 정답 이미지와 다른 도구로 대조한 정합성 검증 결과, 확인하지 못한 항목과 알려진 한계"
---

# 엔진과 신뢰도

ICE가 어떤 엔진으로 분석하는지, 결과를 어떻게 검증했는지, 무엇을 확인하지 못했는지 정리한 문서예요. (2026년 12월 기준)

::: warning 교차 검증
ICE는 공인 인증을 받은 도구가 아니에요. 아래 검증은 개발자가 직접 수행했어요. 수사나 재판에 사용할 결과는 다른 도구로도 확인하고, 사용한 도구의 이름과 버전을 함께 기록하세요.
:::

## 구조

해석은 검증된 공개 엔진이 담당하고, ICE는 결과를 표시하고 신뢰도를 판정해요. 모든 과정은 브라우저 안에서 실행돼요.

<Layers :layers="[
  { name: '증거 파일 (읽기 전용)', items: [['dd', '원시 이미지'], ['E01', '압축·분할 이미지'], ['일반 파일']] },
  { name: '분석 엔진 (WebAssembly)', items: [
    ['libewf', 'E01 압축 해제'],
    ['The Sleuth Kit', '파티션, 파일시스템, 삭제된 파일'],
    ['wimlib', 'CompactOS 압축 해제'],
    ['Mbed TLS', 'BitLocker 복호화'],
    ['YARA-X', '규칙 검사'],
    ['go-exif, saferwall/pe', 'EXIF, PE'],
  ] },
  { name: 'ICE', items: [['내용 상태 판정', '덮어쓰기됨, 위치 추정, 내용 불확실'], ['누락 안내', '읽지 못한 영역·폴더·파티션'], ['화면·보고서']] },
]" />

## 엔진

| 기능 | 엔진 | 버전 |
| --- | --- | --- |
| 파티션, 파일시스템, 삭제된 파일 | [The Sleuth Kit](https://www.sleuthkit.org/) (Autopsy의 기반 엔진) | 4.15.0 |
| E01 | [libewf](https://github.com/libyal/libewf-legacy) | 20140817 |
| CompactOS 압축 | [wimlib](https://wimlib.net/) | 1.14.5 |
| BitLocker | The Sleuth Kit, [Mbed TLS](https://github.com/Mbed-TLS/mbedtls) (AES, SHA-256) | 4.15.0, 3.6.5 |
| YARA | [YARA-X](https://virustotal.github.io/yara-x/) (VirusTotal 공식) | 1.25.0 |
| ZIP | [zip.js](https://github.com/gildas-lormeau/zip.js) (목록에 없는 파일의 흔적, 이름의 인코딩은 ICE가 직접 확인) | 2.31.1 |
| EXIF | [go-exif](https://github.com/dsoprea/go-exif) (HEIC 안의 위치는 ICE가 직접 읽음) | 3.0.1 |
| PE | [saferwall/pe](https://github.com/saferwall/pe) (임포트·익스포트·ImpHash는 ICE가 직접 읽고 pefile과 비교) | 1.6.5 |
| 파일 형식 판별 | [h2non/filetype](https://github.com/h2non/filetype) | 1.1.3 |
| 해시 | [hash-wasm](https://github.com/Daninet/hash-wasm) | 4.12.0 |

디스크 엔진은 버전과 SHA-256을 고정한 소스로 빌드하고, [빌드 스크립트](https://github.com/ParkJeongKyun/ICE/tree/main/engine/disk)를 공개해요.

::: info 원본과 다른 점
The Sleuth Kit에서 발견한 결함을 [수정](https://github.com/ParkJeongKyun/ICE/blob/main/engine/disk/tsk.patch)해서 사용해요. 예를 들어 원본은 삭제된 폴더가 있는 ext4에서 고아 파일을 표시하지 않고, HFS+의 일부 폴더를 열지 못해요. 따라서 같은 버전의 원본보다 항목이 더 많이 표시될 수 있어요.
:::

## 신뢰성 원칙

| 원칙 | 방법 |
| --- | --- |
| 증거를 변경하지 않음 | 파일을 읽기만 함. 업로드하지 않음 |
| 불확실한 결과를 구분 | [내용 상태](./deleted#내용-상태) 표시 |
| 누락을 알림 | 읽지 못한 영역을 노란색으로 안내, CSV 이름에 `-incomplete` |
| 무결성 확인 | [E01 해시 검증](./disk#무결성-검증), 내보낸 파일마다 MD5·SHA-256 |
| 재현 가능 | 엔진 버전 고정, 소스·빌드·검증 코드 공개 |

## 검증 방법

서로 다른 네 가지 기준으로 결과를 대조해요.

<Layers :layers="[
  { name: '비교 기준', items: [
    ['공개된 정답', 'NIST CFReDS, DFTT'],
    ['다른 도구', 'dissect, 7-Zip, 공식 YARA-X'],
    ['운영체제', '리눅스, macOS로 마운트'],
    ['원본 바이트', 'MFT 레코드 직접 해석'],
  ] },
  { name: '비교 항목', items: [['이름·크기'], ['시각', 'NTFS 8가지'], ['내용', 'MD5'], ['삭제 여부'], ['권한·소유자']] },
]" />

## 검증 결과

### 공개된 정답

| 자료 | 확인 항목 | 결과 |
| --- | --- | :-: |
| [NIST Hacking Case](https://cfreds-archive.nist.gov/Hacking_Case.html) | 이미지 MD5, 삭제된 파일 수 | 일치 |
| [DFTT](https://dftt.sourceforge.net/) 1, 6, 7, 9, 10번 | 확장 파티션, 삭제된 파일, 숨긴 파일, 중복 파일시스템 | 일치 ¹ |
| [NIST 삭제 파일 복구](https://cfreds-archive.nist.gov/dfr-test-images.html) 이미지 65개 | 정상 파일의 내용 | 일치 |
| 〃 | 내용이 섞인 삭제된 파일에 상태 표시 | ext 전부, FAT 3개·exFAT 10개 누락 ² |

- ¹ FAT에서 단편화된 뒤 삭제된 파일 3개는 복구되지 않아요. ([한계](#알려진-한계))
- ² 원본 파일시스템에 기록이 남지 않아 판별할 수 없는 경우예요.

### 다른 도구·운영체제와 대조

| 대상 | 비교 기준 | 규모 | 결과 |
| --- | --- | --: | --- |
| Windows XP·7 파일 내용 (MD5) | [dissect](https://github.com/fox-it/dissect) ³ | 9만 1천여 개 | 212개 외 일치 ⁴ |
| Windows XP·7 시각 8가지 | dissect | 11만여 개 | 일치 |
| Windows XP·7·10 이름, 크기, 시각, 삭제 여부 | ICE 이전 엔진 ⁵ | 29만여 개 | 정상 파일 일치. 삭제된 항목 3개는 크기가 다름 |
| Hacking Case 파일 내용 (MD5) | 원본 The Sleuth Kit | 1만 1천여 개 | 일치 |
| Raspberry Pi OS, Debian 12 (ext4) | 리눅스 커널 | 10만여 개 | 일치 |
| FreeBSD 15.1 (UFS2) | dissect | 2만 8천여 개 | 일치 |
| Alpine, FreeBSD 설치 CD | 리눅스 커널 | 2만 6천여 개 | 일치 |
| ext, HFS+, APFS 시험 이미지 16종 | 리눅스, macOS | 1만 1천여 개 | 일치 |
| CompactOS 압축 4방식 | 원본 SHA-1 | 52개 | 일치 |
| ZIP으로 내보낸 파일 | dissect | 6,654개 | 삭제된 임시 파일 3개 외 일치 |
| BitLocker 볼륨 전체 (SHA-256) | [cryptsetup](https://gitlab.com/cryptsetup/cryptsetup)의 시험 이미지 | 14개 | 일치 |
| 사용 중인 공간만 암호화한 BitLocker 볼륨 | [libbde](https://github.com/libyal/libbde) 20261227 | 직접 만든 볼륨 1개 | 사용하지 않은 빈 섹터 외 일치 |
| ZIP 안의 파일 이름, 크기, 내용 (MD5) | Python `zipfile` | 5,120개, 안의 파일 174만여 개 | 이름 표시 방식이 다른 8개 외 일치 |
| E01 전체 해시 (4.87GB, 21.5GB) | 기록된 MD5 | 2개 | 일치 |
| YARA 규칙 14개 | 공식 YARA-X 1.25.0 | 696개 파일 | 일치 3,855건, 위치 43만여 곳 모두 같음 |

- ³ The Sleuth Kit과 코드를 공유하지 않는 독립적인 도구예요.
- ⁴ NTFS 압축 파일이고, 7-Zip으로 추출한 내용은 모두 ICE와 같아요.
- ⁵ The Sleuth Kit과 디스크 원본 바이트로 검증한 엔진이에요.

### 포맷된 디스크의 복구

| 대상 | 결과 |
| --- | --- |
| [NIST 정보 유출 사건](https://cfreds-archive.nist.gov/data_leakage_case/data-leakage-case.html) USB (FAT32), 파일 41개 | 18개는 내용까지 일치. 23개는 포맷 때 클러스터 크기가 바뀌어 내용이 다르고, 모두 **내용 불확실** 표시 |
| macOS exFAT, 파일 423개 — 같은 클러스터 크기로 포맷 (4종) | 416~421개 복구, 내용 일치 |
| 〃 — 다른 클러스터 크기로 포맷 (2종) | 내용이 다르고, 모두 **내용 불확실** 표시 |

## 확인하지 못한 항목

| 항목 | 현재 상태 |
| --- | --- |
| 실제 Mac 디스크, 대용량 APFS, 스냅샷이 있는 APFS | macOS로 만든 작은 이미지로만 확인 |
| Windows나 카메라로 포맷한 exFAT | 같은 조건을 재현한 이미지로만 확인 |
| Windows 11 전체 | 현재 엔진으로는 일부 폴더만 확인. 24H2 이후 미확인 |
| CompactOS 파일이 있는 실제 이미지 | 압축 해제만 별도로 확인 |
| 실제 Windows 설치 디스크의 BitLocker | 공개된 시험 이미지, BitLocker To Go 이미지, 직접 만든 볼륨으로만 확인 |
| Windows에서 사용 중인 공간만 암호화한 BitLocker | Windows 11 이미지로 암호화 영역 기록까지만 확인. 키가 없어 파일 내용은 미확인 |
| 4K 섹터, 64KB보다 큰 NTFS 클러스터 | 실제 이미지로 확인하지 못함 |

## 알려진 한계

결과에 없다는 것이 **존재하지 않는다는 증거는 아니에요**.

| 구분 | 한계 |
| --- | --- |
| Windows 아티팩트 | 레지스트리, 바로가기, Prefetch 등은 해석하지 않음. 파일을 내보내 전용 도구로 분석 |
| 미지원 | XFS, Btrfs, LVM, LUKS·FileVault 복호화, [일부 BitLocker 볼륨](./disk#bitlocker) |
| APFS, HFS+ | 스냅샷과 삭제된 파일을 표시하지 않음 |
| 파티션 | 삭제된 파티션을 찾지 않음 |
| NTFS | 포맷 이전 파일을 찾지 않음. MFT 레코드가 손상된 삭제된 항목은 표시되지 않음 |
| FAT | 삭제하면 단편화 정보가 사라짐. 연속된 것으로 간주해 읽고 **위치 추정** 표시 |
| FAT, exFAT | 단편화된 파일을 삭제하면 뒤쪽 조각의 기록이 사라짐. 그 조각이 다른 삭제된 파일을 덮어쓴 경우 **표시 없이** 다른 내용이 나올 수 있음 |
| NTFS 크기 | 크기가 0으로 기록된 삭제된 파일도 할당 정보가 남아 있으면 그 크기로 표시 (The Sleuth Kit의 방식) |
| 손상된 E01 | 손상된 영역의 파일은 열거나 내보내지 않고 오류 또는 **내용 없음**으로 표시 |
| CD | 심볼릭 링크의 대상을 표시하지 않음. 시각은 수정 시각만 있음 |
| 시각 | 해당 컴퓨터의 시계가 정확했다고 가정. 1970-01-01 00:00:00 UTC는 빈칸으로 표시 |

## 보고서에 사용할 때

<Flow :steps="[
  ['획득 해시 확인', '획득 보고서의 값과 비교'],
  ['ICE로 분석', '북마크, 내용 상태 확인'],
  ['다른 도구로 확인', '같은 파일의 해시 비교'],
  ['기록', 'ICE 버전, 도구 이름과 버전'],
]" />

## 직접 검증하기

검증 코드와 자료의 출처는 [tests/accuracy](https://github.com/ParkJeongKyun/ICE/tree/main/tests/accuracy)에 공개되어 있어요. 잘못된 결과를 발견하면 [Issues](https://github.com/ParkJeongKyun/ICE/issues)에 알려 주세요.
